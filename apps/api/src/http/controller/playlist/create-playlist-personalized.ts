import { eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { db } from '@/db'
import { playlist as playlistSchema, userTrack } from '@/db/schema'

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
          name: z.string(),
          count: z.number().min(1).max(100).default(20),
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
        const { name, count } = request.body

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
        recommendationsUrl.searchParams.append('limit', count.toString())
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
              name,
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

        const result = await createPlaylistResponse.json()

        const {
          id: playlistId,
          uri,
          name: playlistName,
          description: playlistDescription,
          public: playlistPublic,
        } = z
          .object({
            id: z.string(),
            uri: z.string(),
            name: z.string(),
            description: z.string(),
            public: z.boolean(),
          })
          .parse(result)

        const insertResult = await db
          .insert(playlistSchema)
          .values({
            playlistId,
            name: playlistName,
            uri,
            public: playlistPublic,
            description: playlistDescription,
            ownerId: userId,
          })
          .returning()
        const playlist = insertResult[0]

        // 4. Add recommended tracks to the playlist in batches
        const trackUris = tracks.map((track) => track.uri)
        for (let i = 0; i < trackUris.length; i += MAX_TRACKS_PER_REQUEST) {
          const batch = trackUris.slice(i, i + MAX_TRACKS_PER_REQUEST)
          const addTracksResponse = await fetch(
            `https://api.spotify.com/v1/playlists/${playlist.playlistId}/tracks`,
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

        const getCoverResponse = await fetch(
          `https://api.spotify.com/v1/playlists/${playlist.playlistId}/images`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${spotifyAccessToken}`,
            },
          },
        )

        const cover = await getCoverResponse.json()
        const coverUrl = cover[0]?.url // Assuming you want the first image's URL

        if (coverUrl) {
          await db
            .update(playlistSchema)
            .set({ cover: coverUrl })
            .where(eq(playlistSchema.id, playlist.id))
            .execute()
        }

        reply.status(200).send({ playlistId: playlist.id })
      } catch (error) {
        console.error('Error creating personalized playlist:', error)
        reply.status(500).send({ error: 'Internal server error' })
      }
    },
  )
}
