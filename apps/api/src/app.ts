import fastifyCors from '@fastify/cors'
import fastifyJwt from '@fastify/jwt'
import { env } from '@saas/env'
import fastify from 'fastify'

import { authRoutes } from './controller/auth/route'
import { playlistRoutes } from './controller/playlist/route'
import { topRoutes } from './controller/top/routes'
import { auth } from './middlewares/auth'

export const app = fastify()

app.register(fastifyJwt, {
  secret: env.JWT_SECRET,
})

app.register(fastifyCors)

app.register(auth)

app.register(authRoutes)
app.register(topRoutes)
app.register(playlistRoutes)
