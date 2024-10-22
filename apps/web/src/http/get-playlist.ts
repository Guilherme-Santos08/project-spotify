import { api } from './api-client'

export interface Track {
  id: string
  name: string
  uri: string
  artists: string[]
}

export interface Playlist {
  id: string
  name: string
  description?: string
  public: boolean
  uri?: string
  tracks: Track[]
}

export async function getPlaylist(playlistId: string) {
  const result = await api.get(`playlists/${playlistId}`).json<Playlist>()

  return result
}
