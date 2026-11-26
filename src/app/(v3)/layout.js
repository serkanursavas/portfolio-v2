import AnalyticsProvider from '@/components/AnalyticsProvider'

// v3: 3D masa + terminal masaüstü. Kendi tam ekran düzenini Experience kurar.
export default function V3Layout({ children }) {
  return (
    <>
      <AnalyticsProvider />
      {children}
    </>
  )
}
