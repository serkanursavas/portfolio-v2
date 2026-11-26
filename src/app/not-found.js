import StatusScreen from '@/v3/StatusScreen'

export const metadata = {
  title: '404 — Serkan Ursavaş',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      command="cd ./this-page"
      lines={['bash: cd: no such file or directory', 'bu sayfa bulunamadı']}
    />
  )
}
