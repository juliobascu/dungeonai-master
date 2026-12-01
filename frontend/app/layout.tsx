import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DungeonAI Master',
  description: 'Juega D&D 5e con IA como Dungeon Master',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}

