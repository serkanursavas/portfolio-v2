import './globals.css'
import '@/lib/fontawesome'
import LayoutWrapper from '@/components/LayoutWrapper'

export const metadata = {
  title: 'Serkan Ursavaş',
  description: 'Full-stack developer in Adana, Turkey.'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LayoutWrapper>{children}</LayoutWrapper>
      </body>
    </html>
  )
}
