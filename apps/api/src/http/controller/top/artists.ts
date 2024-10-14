import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

export async function getTopArtists(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/me/top/artists',
    {
      schema: {
        tags: ['Spotify'],
        summary: 'Get top artists fromt Spotify',
        querystring: z.object({
          limit: z.string().nullish(),
          offset: z.string().nullish(),
          timeRange: z.string().nullish(),
        }),
      },
    },
    async (request, reply) => {
      const { limit, offset, timeRange } = request.query

      const queryParams = new URLSearchParams({
        limit: limit ?? '10',
        offset: offset ?? '0',
        time_range: timeRange ?? 'medium_term',
      }).toString()

      const spotifyAccesToken = await request.getSpotifyAccessToken()

      const response = await fetch(
        `https://api.spotify.com/v1/me/top/artists?${queryParams}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${spotifyAccesToken}`,
          },
        },
      )

      const result = await response.json()

      reply.status(200).send({ artists: result.items })
    },
  )
}
