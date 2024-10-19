import { Music } from 'lucide-react'

import { Button } from '@/components/ui/button'

import { signInWithSpotify } from './actions'

export default function SignIn() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black p-4 text-white">
      <Music className="mb-4 h-16 w-16 text-[#1DB954]" />
      <h1 className="mb-2 text-3xl font-bold">your.music</h1>
      <p className="mb-8 text-sm text-gray-400">
        Crie suas playlists e descubra novas músicas facilmente.
      </p>
      <form action={signInWithSpotify}>
        <Button
          type="submit"
          className="flex items-center justify-center rounded-full bg-[#1DB954] px-6 py-3 font-semibold text-white transition-colors duration-300 hover:bg-[#1ED760]"
        >
          Entre com o Spotify
        </Button>
      </form>
      <p className="mt-8 text-center text-xs text-gray-500">
        Ao clicar em continuar, você concorda com nossos
        <br />
        <a href="#" className="underline hover:text-gray-400">
          Termos de Serviço
        </a>{' '}
        e{' '}
        <a href="#" className="underline hover:text-gray-400">
          Política de Privacidade
        </a>
        .
      </p>
    </div>
  )
}
