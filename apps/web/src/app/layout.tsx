import './globals.css'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Spotify',
  description: 'Generated playlists based on your music',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
