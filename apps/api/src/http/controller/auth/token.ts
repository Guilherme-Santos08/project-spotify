import { env } from '@saas/env'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'

export async function token(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/token',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Get Spotify token',
      },
    },
    async (_, reply) => {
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
    },
  )
}
