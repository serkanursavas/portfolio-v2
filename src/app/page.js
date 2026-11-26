import Experience from '@/experience/Experience'
import { pageMetadata } from '@/experience/metadata'

// Sinyal deneyimi (EN). Eski ana sayfa bileşeni (HomeClient) repoda duruyor.
export const metadata = pageMetadata('en')

export default function Home() {
  return <Experience lang="en" />
}
