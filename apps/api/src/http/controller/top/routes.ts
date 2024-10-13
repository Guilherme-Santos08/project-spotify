import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/http/middlewares/verify-jwt'

import { getTopArtists } from './artists'
import { getTopTracks } from './tracks'

export async function topRoutes(app: FastifyInstance) {
  app.addHook('onRequest', verifyJwt)

  app.get('/me/top/tracks', getTopTracks)
  app.get('/me/top/artists', getTopArtists)
}
