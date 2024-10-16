import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/http/middlewares/verify-jwt'

import { getProfile } from './get-profile'

export async function userRoutes(app: FastifyInstance) {
  app.register(getProfile).addHook('preHandler', verifyJwt)
}
