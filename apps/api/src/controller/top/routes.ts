import { FastifyInstance } from 'fastify'

import { getTopArtists } from './artists'
import { getTopTracks } from './tracks'

export async function topRoutes(app: FastifyInstance) {
  app.get('/me/top/tracks', getTopTracks)
  app.get('/me/top/artists', getTopArtists)
}
