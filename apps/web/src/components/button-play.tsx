'use client'

import { Play } from 'lucide-react'

interface ButtonPlayProps {
  uri: string
}

export function ButtonPlay({ uri }: ButtonPlayProps) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        window.location.href = uri
      }}
      className="absolute bottom-2 right-2 translate-y-4 transform rounded-full bg-green-500 p-3 opacity-0 shadow-lg transition-all duration-300 ease-in-out group-hover:translate-y-0 group-hover:opacity-100"
    >
      <Play className="h-6 w-6 text-black" />
    </button>
  )
}
