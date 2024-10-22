import { getPlaylist } from '@/http/get-playlist'

export default async function Page({ params }: { params: { id: string } }) {
  const playlist = await getPlaylist(params.id)

  return <pre>{JSON.stringify(playlist, null, 2)}</pre>
}
