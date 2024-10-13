import { env } from '@saas/env'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'

const generateRandomString = (length: number) =>
  [...Array(length)].map(() => (~~(Math.random() * 36)).toString(36)).join('')

export async function login(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/login',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Redirect for login with Spotify',
      },
    },
    async (_, reply) => {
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
    },
  )
}
