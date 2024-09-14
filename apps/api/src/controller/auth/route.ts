import { FastifyInstance } from 'fastify'

import { authenticateWithSpotify } from './authenticate-with-spotify'
import { getProfile } from './get-profile'
import { login } from './login'
import { token } from './token'

export async function authRoutes(app: FastifyInstance) {
  app.get('/callback', authenticateWithSpotify)
  app.get('/token', token)
  app.get('/login', login)
  app.get('/me', getProfile)
}
