import { Geist, Geist_Mono, VT323 } from 'next/font/google'

// Next.js fontları build sırasında indirip kendisi sunar; dışarıya istek yok.
const sans = Geist({ subsets: ['latin', 'latin-ext'], variable: '--font-geist-sans', display: 'swap' })
const mono = Geist_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-geist-mono', display: 'swap' })
// Eski monitör ekranı ve kod yağmuru için piksel font
const crt = VT323({ weight: '400', subsets: ['latin', 'latin-ext'], variable: '--font-crt', display: 'swap' })

export const fontVars = `${sans.variable} ${mono.variable} ${crt.variable}`
