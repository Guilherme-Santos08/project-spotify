import { Header } from '@/components/header'

import { PlaylistForm } from './playlist-form'

export default function CreatePlaylist() {
  return (
    <div className="space-y-4 py-4">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] space-y-4 px-2">
        <h1 className="text-xl font-bold">Criar uma playlist</h1>

        <PlaylistForm />
      </main>
    </div>
  )
}
