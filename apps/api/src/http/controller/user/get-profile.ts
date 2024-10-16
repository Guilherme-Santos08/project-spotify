import { eq } from 'drizzle-orm'
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'

import { db } from '@/db'
import { user } from '@/db/schema'

export async function getProfile(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/me',
    {
      schema: {
        tags: ['User'],
        summary: 'Get user profile from db',
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const userId = await request.getCurrentUserId()

      const result = await db
        .select()
        .from(user)
        .where(eq(user.id, userId))
        .limit(1)
        .execute()

      if (result.length === 0) {
        return reply.status(404).send({ error: 'User not found' })
      }

      reply.status(200).send({ user: result[0] })
    },
  )
}
