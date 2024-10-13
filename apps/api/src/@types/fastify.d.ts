import 'fastify'

declare module 'fastify' {
  export interface FastifyRequest {
    getCurrentUserId(): Promise<string>
    getCurrentSpotifyUserId(): Promise<string>
    getSpotifyAccessToken(): Promise<string>
  }
}
