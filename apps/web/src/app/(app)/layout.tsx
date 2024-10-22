import { redirect } from 'next/navigation'

import { isAuthenticated } from '@/auth/auth'
import { Header } from '@/components/header'
import { Tabs } from '@/components/tabs'

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  if (!isAuthenticated()) {
    redirect('/auth/sign-in')
  }

  return (
    <div className="space-y-4">
      <div>
        <Header />
        <Tabs />
      </div>
      <main className="container mx-auto space-y-4 px-4">{children}</main>
    </div>
  )
}
