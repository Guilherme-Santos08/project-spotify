import { FastifyInstance } from 'fastify'

import { authenticateWithSpotify } from './authenticate-with-spotify'
import { login } from './login'
import { token } from './token'

export async function authRoutes(app: FastifyInstance) {
  app.register(authenticateWithSpotify)
  app.register(token)
  app.register(login)
}
