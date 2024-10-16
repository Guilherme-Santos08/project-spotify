'use server'

import { env } from '@saas/env'
import { redirect } from 'next/navigation'

const generateRandomString = (length: number) =>
  [...Array(length)].map(() => (~~(Math.random() * 36)).toString(36)).join('')

export async function signInWithSpotify() {
  const state = generateRandomString(16)
  const scope =
    'user-read-private user-read-email user-top-read playlist-modify-public playlist-modify-private'

  const spotifySignInURL = new URL('https://accounts.spotify.com/authorize')

  spotifySignInURL.searchParams.set('response_type', 'code')
  spotifySignInURL.searchParams.set('client_id', env.SPOTIFY_CLIENT_ID)
  spotifySignInURL.searchParams.set('scope', scope)
  spotifySignInURL.searchParams.set('redirect_uri', env.SPOTIFY_REDIRECT_URI)
  spotifySignInURL.searchParams.set('state', state)

  redirect(spotifySignInURL.toString())
}
