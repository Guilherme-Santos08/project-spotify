import { PlusCircle } from 'lucide-react'
import Link from 'next/link'

import { Header } from '@/components/header'

export default async function Home() {
  return (
    <div className="space-y-4 py-4">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] space-y-4 px-2">
        {/* <p className="text-sm text-muted-foreground">Selecione uma playlist</p> */}
        <Link href="/create-playlist" className="flex items-center gap-2">
          <PlusCircle className="mr-2 size-4" />
          Criar uma nova plyalist
        </Link>
      </main>
    </div>
  )
}
