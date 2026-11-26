import { Fira_Code } from 'next/font/google'

// v2 tasarımının fontu; Google'dan değil, Next.js üzerinden kendi sunucumuzdan gelir.
export const legacyFont = Fira_Code({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-fira',
  display: 'swap',
})
