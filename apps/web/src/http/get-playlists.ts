import { api } from './api-client'

export interface Playlist {
  id: string
  name: string
  description?: string
  public: boolean
  uri?: string
  cover?: string
}
export interface GetPlaylistsResponse {
  playlists: Playlist[]
}

export async function getPlaylists() {
  const result = await api.get('playlists').json<GetPlaylistsResponse>()

  return result
}
