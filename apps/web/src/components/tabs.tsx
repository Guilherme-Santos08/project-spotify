import { NavLink } from './nav-link'
import { Button } from './ui/button'

export function Tabs() {
  return (
    <nav role="navigation" className="border-b bg-primary-foreground">
      <div className="container mx-auto flex gap-3 px-4">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="rounded-none border-b-2 border-transparent text-muted-foreground hover:bg-inherit data-[current=true]:border-green-400 data-[current=true]:text-foreground"
        >
          <NavLink href="/">Playlists</NavLink>
        </Button>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="rounded-none border-b border-transparent text-muted-foreground hover:bg-inherit data-[current=true]:border-green-400 data-[current=true]:text-foreground"
        >
          <NavLink href="/dashboard">Dashboard</NavLink>
        </Button>
      </div>
    </nav>
  )
}
