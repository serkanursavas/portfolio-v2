import CvPage from '@/experience/CvPage'
import { pageMetadata } from '@/experience/metadata'

export const metadata = pageMetadata('en', 'cv')

export default function Cv() {
  return <CvPage lang="en" />
}
