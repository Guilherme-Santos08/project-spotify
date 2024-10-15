import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { db } from '@/db'
import { userTrack } from '@/db/schema/user-track'

export async function processUserData(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/metrics/process-user-data',
    {
      schema: {
        tags: ['Metrics'],
        summary: 'Process and store user track data',
        security: [{ bearerAuth: [] }],
        response: {
          200: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const userId = await request.getCurrentUserId()
      const spotifyAccessToken = await request.getSpotifyAccessToken()

      // Fetch user's top tracks
      const response = await fetch(
        'https://api.spotify.com/v1/me/top/tracks?limit=10&time_range=medium_term',
        {
          headers: {
            Authorization: `Bearer ${spotifyAccessToken}`,
          },
        },
      )
      const data = await response.json()

      // Process and store the track data
      const tracks = z
        .array(
          z.object({
            id: z.string(),
            name: z.string(),
            artists: z.array(z.object({ name: z.string() })),
            album: z.object({ name: z.string() }),
            popularity: z.number(),
          }),
        )
        .parse(data.items)

      for (const track of tracks) {
        await db
          .insert(userTrack)
          .values({
            userId,
            trackId: track.id,
            trackName: track.name,
            artistName: track.artists[0].name,
            albumName: track.album.name,
            popularity: track.popularity,
          })
          .onConflictDoUpdate({
            target: [userTrack.userId, userTrack.trackId],
            set: {
              popularity: track.popularity,
            },
          })
      }

      reply
        .status(200)
        .send({ message: 'User data processed and stored successfully' })
    },
  )
}
