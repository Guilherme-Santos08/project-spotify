import { FastifyReply, FastifyRequest } from 'fastify'

import { env } from '../../env'

export async function token(
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: env.SPOTIFY_CLIENT_ID,
      client_secret: env.SPOTIFY_CLIENT_SECRET,
    }),
  })

  const result = await response.json()

  reply.status(200).send(result)
}
