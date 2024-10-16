import { api } from './api-client'

interface SignInWithSpotifyRequest {
  code: string
  state: string
}

interface SignInWithSpotifyResponse {
  token: string
}

export async function signInWithSpotify({
  code,
  state,
}: SignInWithSpotifyRequest) {
  const result = await api
    .post('sessions/spotify', {
      json: {
        code,
        state,
      },
    })
    .json<SignInWithSpotifyResponse>()

  return result
}
