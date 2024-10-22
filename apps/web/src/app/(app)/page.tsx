import { Playlists } from '@/components/playlists'

export default async function Home() {
  return (
    <>
      <h1 className="text-xl font-bold">Playlists</h1>
      <Playlists aspectRatio="square" height={200} width={200} />
    </>
  )
}
