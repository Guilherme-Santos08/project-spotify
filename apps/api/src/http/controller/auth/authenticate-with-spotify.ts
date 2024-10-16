import { env } from '@saas/env'
import { and, eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { db } from '@/db'
import { account as accountSchema, user as userSchema } from '@/db/schema'

export async function authenticateWithSpotify(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/sessions/spotify',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Authenticate with Spotify',
        body: z.object({
          code: z.string().nullable(),
          state: z.string().nullable(),
        }),
        response: {
          201: z.object({
            token: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { code, state } = request.body

      console.log(code, state)
      // Verifique se o estado é nulo, para evitar ataques CSRF
      if (state === null) {
        return reply.redirect(
          '/#' +
            new URLSearchParams({
              error: 'state_mismatch',
            }).toString(),
        )
      }

      const authHeader =
        'Basic ' +
        Buffer.from(
          `${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`,
        ).toString('base64')

      const spotifyAccessTokenResponse = await fetch(
        'https://accounts.spotify.com/api/token',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: authHeader,
          },
          body: new URLSearchParams({
            code: code!,
            redirect_uri: env.SPOTIFY_REDIRECT_URI,
            grant_type: 'authorization_code',
          }).toString(),
        },
      )

      const spotifyAccessTokenData = await spotifyAccessTokenResponse.json()

      const {
        access_token: spotifyAccessToken,
        scope,
        refresh_token: spotifyRefreshToken,
      } = z
        .object({
          access_token: z.string(),
          token_type: z.literal('Bearer'),
          scope: z.string(),
          refresh_token: z.string(),
          expires_in: z.number(),
        })
        .parse(spotifyAccessTokenData)

      const spotifyUser = await fetch('https://api.spotify.com/v1/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${spotifyAccessToken}`,
        },
      })

      const spotifyUserData = await spotifyUser.json()

      const {
        id: spotifyId,
        display_name: displayName,
        email,
        images,
      } = z
        .object({
          id: z.string(),
          display_name: z.string(),
          email: z.string(),
          images: z.array(
            z.object({
              url: z.string(),
            }),
          ),
        })
        .parse(spotifyUserData)

      let user = await db.query.user.findFirst({
        where: eq(userSchema.email, email),
      })

      if (!user) {
        const insertResult = await db
          .insert(userSchema)
          .values({
            email,
            name: displayName,
            avatarUrl: images[1].url,
          })
          .returning()
        user = insertResult[0]
      }

      let account = await db.query.account.findFirst({
        where: and(
          eq(accountSchema.provider, 'SPOTIFY'),
          eq(accountSchema.userId, user.id),
        ),
      })

      if (!account) {
        const insertResult = await db
          .insert(accountSchema)
          .values({
            provider: 'SPOTIFY',
            providerAccountId: spotifyId,
            userId: user.id,
            refreshToken: spotifyRefreshToken,
            scope,
          })
          .returning()
        account = insertResult[0]
      }

      const token = await reply.jwtSign(
        { sub: user.id },
        {
          sign: {
            expiresIn: '1d',
          },
        },
      )

      return reply.status(201).send({ token })
    },
  )
}
