import { Geist, Geist_Mono } from 'next/font/google'

// Next.js fontları build sırasında indirip kendisi sunar; dışarıya istek yok.
const sans = Geist({ subsets: ['latin', 'latin-ext'], variable: '--font-geist-sans', display: 'swap' })
const mono = Geist_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-geist-mono', display: 'swap' })

export const fontVars = `${sans.variable} ${mono.variable}`
