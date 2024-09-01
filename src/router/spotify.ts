import { FastifyInstance } from 'fastify'
import { z } from 'zod'

import { env } from '../env'

const generateRandomString = length =>
  [...Array(length)].map(() => (~~(Math.random() * 36)).toString(36)).join('')

export async function spotifyRoutes(app: FastifyInstance) {
  app.get('/token', async (request, reply) => {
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
  })

  app.get('/login', async (request, reply) => {
    const state = generateRandomString(16)
    const scope = 'user-read-private user-read-email user-top-read'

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
  })

  app.get('/callback', async (request, reply) => {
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
  })

  app.get('/me', async (request, reply) => {
    try {
      const response = await fetch('https://api.spotify.com/v1/me', {
        method: 'GET',
        headers: {
          Authorization: `${request.headers.authorization}`,
        },
      })

      const result = await response.json()

      reply.status(200).send(result)
    } catch (error) {
      reply.status(500).send(error)
    }
  })

  app.get('me/top/tracks', async (request, reply) => {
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

    try {
      const response = await fetch(`https://api.spotify.com/v1/me/top/tracks?${queryParams}`, {
        method: 'GET',
        headers: {
          Authorization: `${request.headers.authorization}`,
        },
      })

      const result = await response.json()

      reply.status(200).send(result)
    } catch (error) {
      reply.status(500).send(error)
    }
  })

  app.get('/me/top/artists', async (request, reply) => {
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

    try {
      const response = await fetch(`https://api.spotify.com/v1/me/top/artists?${queryParams}`, {
        method: 'GET',
        headers: {
          Authorization: `${request.headers.authorization}`,
        },
      })

      const result = await response.json()

      reply.status(200).send(result)
    } catch (error) {
      reply.status(500).send(error)
    }
  })

  app.get('/artist/:artistId', async (request, reply) => {
    const artistParamsSchema = z.object({
      artistId: z.string(),
    })

    const { artistId } = artistParamsSchema.parse(request.params)

    const response = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
      method: 'GET',
      headers: {
        Authorization: `${request.headers.authorization}`,
      },
    })

    const result = await response.json()

    reply.status(200).send(result)
  })
}
