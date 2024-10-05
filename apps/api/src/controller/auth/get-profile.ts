import { FastifyReply, FastifyRequest } from 'fastify'

export async function getProfile(request: FastifyRequest, reply: FastifyReply) {
  const userId = await request.getCurrentUserId()
  const spotifyAccesToken = await request.getSpotifyAccessToken(userId)

  const response = await fetch('https://api.spotify.com/v1/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${spotifyAccesToken}`,
    },
  })

  const result = await response.json()

  reply.status(200).send(result)
}
