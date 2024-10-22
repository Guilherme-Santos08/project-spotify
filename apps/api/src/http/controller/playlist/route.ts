import { FastifyInstance } from 'fastify'

import { verifyJwt } from '@/http/middlewares/verify-jwt'

import { createPlaylist } from './create-playlist'
import { createPersonalizedPlaylist } from './create-playlist-personalized'
import { getPlaylist } from './get-playlist'
import { getPlaylists } from './get-playlists'

export async function playlistRoutes(app: FastifyInstance) {
  app.addHook('onRequest', verifyJwt)

  app.register(getPlaylists)
  app.register(createPlaylist)
  app.register(createPersonalizedPlaylist)
  app.register(getPlaylist)
}
