import { env } from '@saas/env'
import { FastifyReply, FastifyRequest } from 'fastify'

const generateRandomString = (length: number) =>
  [...Array(length)].map(() => (~~(Math.random() * 36)).toString(36)).join('')

export async function login(request: FastifyRequest, reply: FastifyReply) {
  const state = generateRandomString(16)
  const scope =
    'user-read-private user-read-email user-top-read playlist-modify-public playlist-modify-private'

  const queryParams = new URLSearchParams({
    response_type: 'code',
    client_id: env.SPOTIFY_CLIENT_ID,
    scope,
    redirect_uri: env.SPOTIFY_REDIRECT_URI,
    state,
  }).toString()

  const redirectUrl = `https://accounts.spotify.com/authorize?${queryParams}`
  console.log(redirectUrl)

  reply.redirect(redirectUrl)
}
