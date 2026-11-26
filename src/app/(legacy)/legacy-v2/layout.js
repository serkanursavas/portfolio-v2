import { headers } from 'next/headers'
import '@/lib/fontawesome'
import LayoutWrapper from '@/components/LayoutWrapper'
import { LegacyBaseProvider } from '@/components/LegacyBase'
import { legacyFont } from '@/components/legacyFont'

// Portfolio v2 yedeği. Yalnızca LEGACY_V2_PATH ile verilen gizli adresten açılır
// (bkz. src/middleware.js); arama motorlarına kapalıdır.
export const metadata = {
  title: 'Serkan Ursavaş — v2',
  robots: { index: false, follow: false, nocache: true },
}

export default async function LegacyLayout({ children }) {
  const base = (await headers()).get('x-legacy-base') || ''
  return (
    <div className={`${legacyFont.variable} legacy-font`}>
      <LegacyBaseProvider base={base}>
        <LayoutWrapper>{children}</LayoutWrapper>
      </LegacyBaseProvider>
    </div>
  )
}
