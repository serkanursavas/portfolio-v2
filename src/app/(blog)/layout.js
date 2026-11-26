import '@/lib/fontawesome'
import LayoutWrapper from '@/components/LayoutWrapper'
import { legacyFont } from '@/components/legacyFont'

// Blog şimdilik v2 çerçevesiyle yaşar.
export default function BlogGroupLayout({ children }) {
  return (
    <div className={`${legacyFont.variable} legacy-font`}>
      <LayoutWrapper>{children}</LayoutWrapper>
    </div>
  )
}
