import { eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import z from 'zod'

import { db } from '@/db'
import { playlist, user } from '@/db/schema'

export async function getPlaylists(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/playlists',
    {
      schema: {
        tags: ['Playlist'],
        summary: 'Get playlists',
        security: [{ bearerAuth: [] }],
        response: {
          200: z.object({
            playlists: z.array(
              z.object({
                id: z.string(),
                name: z.string(),
                description: z.string().nullable(),
                public: z.boolean().nullable(),
                uri: z.string().nullable(),
                cover: z.string().nullable(),
                owner: z
                  .object({
                    id: z.string(),
                    name: z.string().nullable(),
                    email: z.string().nullable(),
                  })
                  .nullable(),
              }),
            ),
          }),
        },
      },
    },
    async (request, reply) => {
      const userId = await request.getCurrentUserId()

      const result = await db
        .select({
          id: playlist.id,
          name: playlist.name,
          description: playlist.description,
          public: playlist.public,
          uri: playlist.uri,
          cover: playlist.cover,
          owner: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
        })
        .from(playlist)
        .where(eq(playlist.ownerId, userId))
        .leftJoin(user, eq(playlist.ownerId, user.id))
        .orderBy(playlist.createdAt)

      console.log(result)

      reply.status(200).send({ playlists: result })
    },
  )
}
