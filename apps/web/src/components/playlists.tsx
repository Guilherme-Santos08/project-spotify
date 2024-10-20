import Image from 'next/image'
import Link from 'next/link'

import { getPlaylists } from '@/http/get-playlists'
import { cn } from '@/lib/utils'

import { ButtonPlay } from './button-play'
import { Card, CardContent, CardHeader } from './ui/card'

interface PlaylistArtworkProps {
  aspectRatio?: 'portrait' | 'square'
  width?: number
  height?: number
}

export async function Playlists({
  aspectRatio = 'portrait',
  width,
  height,
}: PlaylistArtworkProps) {
  const { playlists } = await getPlaylists()

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {playlists.map((playlist) => {
        return (
          <Link href={`/playlist/${playlist.id}`} key={playlist.id}>
            <Card className="group overflow-hidden rounded-lg bg-primary-foreground transition-all duration-300 ease-in-out hover:bg-primary-foreground/80">
              <CardHeader className="relative overflow-hidden rounded-md p-0">
                <Image
                  src={playlist.cover ?? ''}
                  alt={playlist.name}
                  width={width}
                  height={height}
                  className={cn(
                    'h-auto w-auto object-cover transition-all group-hover:scale-105',
                    aspectRatio === 'portrait'
                      ? 'aspect-[3/4]'
                      : 'aspect-square',
                  )}
                />
                <ButtonPlay uri={playlist.uri!} />
              </CardHeader>
              <CardContent className="p-4">
                <h2 className="truncate font-bold">{playlist.name}</h2>
                <p className="truncate text-sm text-muted-foreground">
                  {playlist.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}
