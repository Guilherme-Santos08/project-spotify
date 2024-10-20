import { Header } from '@/components/header'
import { Playlists } from '@/components/playlists'
import { Tabs } from '@/components/tabs'

export default async function Home() {
  return (
    <div className="space-y-4">
      <div>
        <Header />
        <Tabs />
      </div>
      <main className="mx-auto w-full max-w-[1200px] space-y-4 px-2">
        <h1 className="text-xl font-bold">Playlists</h1>
        <Playlists aspectRatio="square" height={200} width={200} />
      </main>
    </div>
  )
}
