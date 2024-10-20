import { api } from './api-client'

interface CreateProjectRequest {
  playlistName: string
  trackCount: string
}

type CreateProjectResponse = void

export async function createPlaylist({
  playlistName,
  trackCount,
}: CreateProjectRequest): Promise<CreateProjectResponse> {
  await api.post('metrics/process-user-data')

  await api
    .post(`playlists/personalized`, {
      json: {
        name: playlistName,
        count: Number(trackCount),
      },
    })
    .then((response) => response.json())
    .then((data) => console.log(data))
}
