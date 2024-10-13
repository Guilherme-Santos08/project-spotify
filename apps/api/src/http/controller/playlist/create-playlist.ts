import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import z from 'zod'

import { db } from '@/db'
import { playlist as playlistSchema } from '@/db/schema'
export async function createPlaylist(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/playlists',
    {
      schema: {
        tags: ['Playlist'],
        summary: 'Get playlists',
        security: [{ bearerAuth: [] }],
        body: z.object({
          name: z.string(),
          description: z.string(),
          public: z.boolean(),
        }),
        response: {
          201: z.object({
            id: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { name, description, public: isPublic } = request.body

      const userId = await request.getCurrentUserId()
      const spotifyAccesToken = await request.getSpotifyAccessToken()
      const spotifyUserId = await request.getCurrentSpotifyUserId()

      const response = await fetch(
        `https://api.spotify.com/v1/users/${spotifyUserId}/playlists`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${spotifyAccesToken}`,
          },
          body: JSON.stringify({
            name,
            description,
            public: isPublic,
          }),
        },
      )

      const result = await response.json()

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

      reply.status(200).send({ id: playlist.id })
    },
  )
}
