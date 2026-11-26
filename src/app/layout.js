import './globals.css'

// Kök layout yalın: v3, blog, gizli v2 ve admin kendi düzenlerini taşır.
export const metadata = {
  title: 'Serkan Ursavaş',
  description: 'Software engineer.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
