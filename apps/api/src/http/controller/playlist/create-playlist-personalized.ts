import { eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { db } from '@/db'
import { userTrack } from '@/db/schema'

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
          trackCount: z.number().min(1).max(50).default(20),
        }),
        response: {
          200: z.object({
            playlistId: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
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
        .limit(5)
        .execute()

      // 2. Use these tracks as seeds for Spotify recommendations
      const seedTracks = userTopTracks.map((track) => track.trackId).join(',')

      const recommendationsUrl = new URL(
        'https://api.spotify.com/v1/recommendations',
      )
      recommendationsUrl.searchParams.append('seed_tracks', seedTracks)
      recommendationsUrl.searchParams.append('limit', trackCount.toString())
      recommendationsUrl.searchParams.append('min_popularity', '40')

      const recommendationsResponse = await fetch(`recommendationsUrl`, {
        headers: {
          Authorization: `Bearer ${spotifyAccessToken}`,
        },
      })
      const recommendations = await recommendationsResponse.json()

      const trackSchema = z
        .array(
          z.object({
            href: z.string().url(),
            id: z.string(),
            is_local: z.boolean(),
            name: z.string(),
            popularity: z.number(),
            preview_url: z.string().url().nullable(),
            track_number: z.number(),
            type: z.literal('track'),
            uri: z.string(),
          }),
        )
        .parse(recommendations.tracks)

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
            description: 'Playlist personalizada baseada no seu gosto musical',
            public: false,
          }),
        },
      )
      const playlist = await createPlaylistResponse.json()

      // 4. Add recommended tracks to the playlist
      const trackUris = trackSchema.map((track) => track.uri)
      await fetch(
        `https://api.spotify.com/v1/playlists/${playlist.id}/tracks`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${spotifyAccessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            uris: trackUris,
          }),
        },
      )

      reply.status(200).send({
        playlistId: playlist.id,
      })
    },
  )
}
