import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'

export async function getTopArtists(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const querySchema = z.object({
    limit: z.string().nullish(),
    offset: z.string().nullish(),
    timeRange: z.string().nullish(),
  })

  const { limit, offset, timeRange } = querySchema.parse(request.query)

  const queryParams = new URLSearchParams({
    limit: limit ?? '10',
    offset: offset ?? '0',
    time_range: timeRange ?? 'medium_term',
  }).toString()

  const userId = await request.getCurrentUserId()
  const spotifyAccesToken = await request.getSpotifyAccessToken(userId)

  try {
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

    reply.status(200).send(result)
  } catch (error) {
    reply.status(500).send(error)
  }
}
