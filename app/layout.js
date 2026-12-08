import { Fraunces, Inter } from 'next/font/google'
import './globals.css'

const heading = Fraunces({ subsets: ['latin'], variable: '--font-heading' })
const body = Inter({ subsets: ['latin'], variable: '--font-body' })

export const metadata = {
  title: 'BC Music Guild Musician Finder',
  description: 'Find bandmates and collaborators in the BC Music Guild',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  )
}