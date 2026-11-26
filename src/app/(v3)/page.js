import Experience from '@/v3/Experience'
import { pageMetadata } from '@/v3/metadata'

// Sinyal deneyimi (EN). Eski ana sayfa bileşeni (HomeClient) repoda duruyor.
export const metadata = pageMetadata('en')

export default function Home() {
  return <Experience lang="en" />
}
