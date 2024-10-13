import { eq } from 'drizzle-orm'
import { FastifyReply, FastifyRequest } from 'fastify'

import { db } from '@/db'
import { playlist } from '@/db/schema'

export async function getPlaylists(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const userId = await request.getCurrentUserId()

  try {
    const playlists = await db.query.playlist.findMany({
      where: eq(playlist.ownerId, userId),
    })

    reply.status(200).send(playlists)
  } catch (error) {
    reply.status(500).send(error)
  }
}
