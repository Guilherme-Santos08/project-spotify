import { env } from '@saas/env'
import { and, eq } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'
import fastifyPlugin from 'fastify-plugin'
import z from 'zod'

import { db } from '@/db'
import { account as accountSchema } from '@/db/schema'

export const auth = fastifyPlugin(async (app: FastifyInstance) => {
  app.addHook('preHandler', async (request) => {
    request.getCurrentUserId = async () => {
      try {
        const { sub } = await request.jwtVerify<{ sub: string }>()

        return sub
      } catch (error) {
        throw new Error('Invalid token')
      }
    }

    request.getSpotifyAccessToken = async () => {
      const userId = await request.getCurrentUserId()

      const account = await db.query.account.findFirst({
        where: and(
          eq(accountSchema.provider, 'SPOTIFY'),
          eq(accountSchema.userId, userId),
        ),
      })

      if (!account) {
        throw new Error('Account not found')
      }

      const tokenData = await refreshSpotifyToken(account!.refreshToken!)

      if (!tokenData) {
        throw new Error('Token not found')
      }

      if (tokenData.refresh_token) {
        // Atualiza os dados do token no banco de dados
        await db
          .update(accountSchema)
          .set({
            refreshToken: tokenData.refresh_token,
          })
          .where(eq(accountSchema.id, account.id))
      }

      return tokenData.access_token
    }

    request.getCurrentSpotifyUserId = async () => {
      const userId = await request.getCurrentUserId()

      const account = await db.query.account.findFirst({
        where: and(
          eq(accountSchema.provider, 'SPOTIFY'),
          eq(accountSchema.userId, userId),
        ),
      })

      if (!account) {
        throw new Error('Spotify account not found')
      }

      return account.providerAccountId
    }
  })
})

async function refreshSpotifyToken(refreshToken: string) {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization:
        'Basic ' +
        Buffer.from(
          `${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`,
        ).toString('base64'),
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  })

  if (!response.ok) {
    console.error('Error refreshing token:', response.statusText)
  }

  const data = await response.json()

  const dataParse = z
    .object({
      access_token: z.string(),
      token_type: z.literal('Bearer'),
      expires_in: z.number(),
      scope: z.string(),
      refresh_token: z.string().optional(),
    })
    .parse(data)

  console.log(dataParse)

  return {
    access_token: dataParse.access_token,
    refresh_token: dataParse.refresh_token,
  }
}
