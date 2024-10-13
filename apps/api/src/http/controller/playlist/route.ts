import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/http/middlewares/verify-jwt'

import { createPlaylist } from './create-playlist'
import { getPlaylists } from './get-playlists'

export async function playlistRoutes(app: FastifyInstance) {
  app.addHook('onRequest', verifyJwt)

  app.post('/playlists', createPlaylist)
  app.get('/playlists', getPlaylists)
}
