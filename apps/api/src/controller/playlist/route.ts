import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/middlewares/verify-jwt'

import { createPlaylist } from './create-playlist'

export async function playlistRoutes(app: FastifyInstance) {
  app.addHook('onRequest', verifyJwt)

  app.post('/playlists', createPlaylist)
}
