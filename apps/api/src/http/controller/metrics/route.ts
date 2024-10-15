import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/http/middlewares/verify-jwt'

import { processUserData } from './process-user-data'

export async function metricsRoutes(app: FastifyInstance) {
  app.addHook('onRequest', verifyJwt)

  app.register(processUserData)
}
