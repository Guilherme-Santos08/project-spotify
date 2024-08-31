import { FastifyInstance } from 'fastify'

export async function spotifyRoutes(app: FastifyInstance) {
  app.get('/', async (request, reply) => {
    return { message: 'Hello World!' }
  })
}
