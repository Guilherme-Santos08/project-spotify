import fastifyCors from '@fastify/cors'
import fastify from 'fastify'

import { authRoutes } from './controller/auth/route'
import { topRoutes } from './controller/top/routes'

export const app = fastify()

app.register(fastifyCors)

app.register(authRoutes)
app.register(topRoutes)
