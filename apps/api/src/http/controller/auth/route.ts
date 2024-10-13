import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/http/middlewares/verify-jwt'

import { authenticateWithSpotify } from './authenticate-with-spotify'
import { getProfile } from './get-profile'
import { login } from './login'
import { token } from './token'

export async function authRoutes(app: FastifyInstance) {
  app.get('/callback', authenticateWithSpotify)
  app.get('/token', token)
  app.get('/login', login)

  app.get('/me', { onRequest: [verifyJwt] }, getProfile)
}
