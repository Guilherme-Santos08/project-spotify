import { InterceptedSheetContent } from '@/components/intercepted-sheet-content'
import { Sheet, SheetHeader, SheetTitle } from '@/components/ui/sheet'

import { PlaylistForm } from '../../create-playlist/playlist-form'

export default function CreatePlaylist() {
  return (
    <Sheet defaultOpen>
      <InterceptedSheetContent>
        <SheetHeader>
          <SheetTitle>Criar uma playlist</SheetTitle>
        </SheetHeader>

        <div className="py-4">
          <PlaylistForm />
        </div>
      </InterceptedSheetContent>
    </Sheet>
  )
}
