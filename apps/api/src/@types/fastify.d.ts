import 'fastify'

declare module 'fastify' {
  export interface FastifyRequest {
    getCurrentUserId(): Promise<string>
    getSpotifyAccessToken(): Promise<string>
  }
}
