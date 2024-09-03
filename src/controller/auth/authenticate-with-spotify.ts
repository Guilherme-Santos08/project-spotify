import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

import { env } from '../../env'

export async function authenticateWithSpotify(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const querySchema = z.object({
    code: z.string().nullable(),
    state: z.string().nullable(),
  })

  const { code, state } = querySchema.parse(request.query)

  // Verifique se o estado é nulo, para evitar ataques CSRF
  if (state === null) {
    return reply.redirect(
      '/#' +
        new URLSearchParams({
          error: 'state_mismatch',
        }).toString(),
    )
  }

  const authHeader = 'Basic ' +
    Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)
      .toString('base64')

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: authHeader,
    },
    body: new URLSearchParams({
      code: code!,
      redirect_uri: env.SPOTIFY_REDIRECT_URI,
      grant_type: 'authorization_code',
    }).toString(),
  })

  const result = await response.json()

  return reply.status(200).send(result)
}
