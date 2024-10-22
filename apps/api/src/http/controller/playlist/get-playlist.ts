import { eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import z from 'zod'

import { db } from '@/db'
import { playlist as playlistSchema } from '@/db/schema'

export async function getPlaylist(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().get(
    '/playlists/:playlistId',
    {
      schema: {
        tags: ['Playlist'],
        summary: 'Get playlist details',
        security: [{ bearerAuth: [] }],
        params: z.object({
          playlistId: z.string(),
        }),
        response: {
          200: z.object({
            id: z.string(),
            uri: z.string(),
            name: z.string(),
            description: z.string(),
            public: z.boolean(),
            tracks: z.array(
              z.object({
                id: z.string(),
                name: z.string(),
                uri: z.string(),
                artists: z.array(z.string()),
              }),
            ),
          }),
        },
      },
    },
    async (request, reply) => {
      const { playlistId } = request.params
      const spotifyAccessToken = await request.getSpotifyAccessToken()

      const responseDb = await db
        .select()
        .from(playlistSchema)
        .where(eq(playlistSchema.id, playlistId))
        .limit(1)
        .execute()

      const playlist = responseDb[0]

      const spotifyResponse = await fetch(
        `https://api.spotify.com/v1/playlists/${playlist.playlistId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${spotifyAccessToken}`,
          },
        },
      )

      const spotifyData = await spotifyResponse.json()

      const playlistData = z
        .object({
          id: z.string(),
          uri: z.string(),
          name: z.string(),
          description: z.string().nullable(),
          public: z.boolean(),
          tracks: z.object({
            items: z.array(
              z.object({
                track: z.object({
                  id: z.string(),
                  name: z.string(),
                  uri: z.string(),
                  artists: z.array(
                    z.object({
                      name: z.string(),
                    }),
                  ),
                }),
              }),
            ),
          }),
        })
        .parse(spotifyData)

      const formattedTracks = playlistData.tracks.items.map((item) => ({
        id: item.track.id,
        name: item.track.name,
        uri: item.track.uri,
        artists: item.track.artists.map((artist) => artist.name),
      }))

      reply.status(200).send({
        id: playlistData.id,
        uri: playlistData.uri,
        name: playlistData.name,
        description: playlistData.description || '',
        public: playlistData.public,
        tracks: formattedTracks,
      })
    },
  )
}
