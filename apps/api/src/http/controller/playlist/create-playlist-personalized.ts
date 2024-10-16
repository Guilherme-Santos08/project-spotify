import { eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { db } from '@/db'
import { userTrack } from '@/db/schema'

const MAX_SEED_TRACKS = 5
const MAX_TRACKS_PER_REQUEST = 100

export async function createPersonalizedPlaylist(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/playlists/personalized',
    {
      schema: {
        tags: ['Playlists'],
        summary: "Create a personalized playlist based on user's music taste",
        security: [{ bearerAuth: [] }],
        body: z.object({
          playlistName: z.string(),
          trackCount: z.number().min(1).max(100).default(20),
        }),
        response: {
          200: z.object({
            playlistId: z.string(),
          }),
          400: z.object({
            error: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      try {
        const userId = await request.getCurrentUserId()
        const spotifyAccessToken = await request.getSpotifyAccessToken()
        const spotifyUserId = await request.getCurrentSpotifyUserId()
        const { playlistName, trackCount } = request.body

        // 1. Fetch user's top tracks from our database
        const userTopTracks = await db
          .select()
          .from(userTrack)
          .where(eq(userTrack.userId, userId))
          .orderBy(userTrack.popularity)
          .limit(MAX_SEED_TRACKS)
          .execute()

        if (userTopTracks.length === 0) {
          return reply
            .status(400)
            .send({ error: 'No top tracks found for user' })
        }

        // 2. Use these tracks as seeds for Spotify recommendations
        const seedTracks = userTopTracks.map((track) => track.trackId).join(',')
        const recommendationsUrl = new URL(
          'https://api.spotify.com/v1/recommendations',
        )
        recommendationsUrl.searchParams.append('seed_tracks', seedTracks)
        recommendationsUrl.searchParams.append('limit', trackCount.toString())
        recommendationsUrl.searchParams.append('min_popularity', '70')

        const recommendationsResponse = await fetch(
          recommendationsUrl.toString(),
          {
            headers: { Authorization: `Bearer ${spotifyAccessToken}` },
          },
        )

        if (!recommendationsResponse.ok) {
          throw new Error(
            `Failed to get recommendations: ${recommendationsResponse.statusText}`,
          )
        }

        const recommendations = await recommendationsResponse.json()

        const trackSchema = z.array(
          z.object({
            id: z.string(),
            uri: z.string(),
          }),
        )
        const tracks = trackSchema.parse(recommendations.tracks)

        // 3. Create a new playlist
        const createPlaylistResponse = await fetch(
          `https://api.spotify.com/v1/users/${spotifyUserId}/playlists`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${spotifyAccessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: playlistName,
              description:
                'Playlist personalizada baseada no seu gosto musical',
              public: false,
            }),
          },
        )

        if (!createPlaylistResponse.ok) {
          throw new Error(
            `Failed to create playlist: ${createPlaylistResponse.statusText}`,
          )
        }

        const playlist = await createPlaylistResponse.json()

        // 4. Add recommended tracks to the playlist in batches
        const trackUris = tracks.map((track) => track.uri)
        for (let i = 0; i < trackUris.length; i += MAX_TRACKS_PER_REQUEST) {
          const batch = trackUris.slice(i, i + MAX_TRACKS_PER_REQUEST)
          const addTracksResponse = await fetch(
            `https://api.spotify.com/v1/playlists/${playlist.id}/tracks`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${spotifyAccessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ uris: batch }),
            },
          )

          if (!addTracksResponse.ok) {
            throw new Error(
              `Failed to add tracks to playlist: ${addTracksResponse.statusText}`,
            )
          }
        }

        reply.status(200).send({ playlistId: playlist.id })
      } catch (error) {
        console.error('Error creating personalized playlist:', error)
        reply.status(500).send({ error: 'Internal server error' })
      }
    },
  )
}
