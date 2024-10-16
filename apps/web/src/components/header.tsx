import { Music } from 'lucide-react'

import { ProfileButton } from './profile-button'
import { Separator } from './ui/separator'

export async function Header() {
  return (
    <div className="mx-auto flex max-w-[1200px] items-center justify-between">
      <div className="flex items-center gap-3">
        {/* <Image className="size-6 dark:invert" alt="Rocketseat" /> */}
        <Music className="size-3 -rotate-[24deg] text-border" />
      </div>

      <div className="flex items-center gap-4">
        {/* <ThemeSwitcher /> */}

        <Separator orientation="vertical" className="h-5" />

        <ProfileButton />
      </div>
    </div>
  )
}
