import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'

export async function getProfile(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/me/spotify',
    {
      schema: {
        tags: ['Spotify'],
        summary: 'Get user profile from Spotify',
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const spotifyAccesToken = await request.getSpotifyAccessToken()

      const response = await fetch('https://api.spotify.com/v1/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${spotifyAccesToken}`,
        },
      })

      const result = await response.json()

      reply.status(200).send({ user: result })
    },
  )
}
