import { Music } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { CommandMenu } from './command-menu'
import { ProfileButton } from './profile-button'
import { ThemeSwitcher } from './theme/theme-switcher'

export function Header() {
  return (
    <header className="border-b bg-primary-foreground">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Music className="size-6 -rotate-[24deg] text-border text-green-400" />
            <h1 className="hidden text-xl font-bold sm:block">Your.Music</h1>
          </div>

          <div className="flex items-center space-x-4">
            <CommandMenu />
            <Link
              className={cn(
                buttonVariants({ variant: 'default', size: 'sm' }),
                'h-8 bg-green-400 hover:bg-green-500',
              )}
              href="/create-playlist"
            >
              Nova playlist
            </Link>
            <ThemeSwitcher />
            <ProfileButton />
          </div>
        </div>
      </div>
    </header>
  )
}
