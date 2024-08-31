import fastifyCors from '@fastify/cors'
import fastify from 'fastify'

import { spotifyRoutes } from './router/spotify'

export const app = fastify()

app.register(fastifyCors)

app.register(spotifyRoutes, {
  prefix: '/',
})
