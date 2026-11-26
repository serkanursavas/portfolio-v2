'use client'

import { useEffect, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/'

// Şifre çözülme efekti: karakterler soldan sağa doğru oturur.
// Ekran okuyucu her zaman gerçek metni okur; sunucu çıktısı da gerçek metindir.
export default function Scramble({ text, play, reduced, as: Tag = 'span', className }) {
  const [out, setOut] = useState(text)

  useEffect(() => {
    if (!play || reduced) {
      setOut(text)
      return
    }
    let raf
    const start = performance.now()
    const dur = Math.min(900, 280 + text.length * 22)
    const tick = now => {
      const p = (now - start) / dur
      if (p >= 1) {
        setOut(text)
        return
      }
      const revealed = Math.floor(p * text.length)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        s += i < revealed || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }
      setOut(s)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [play, text, reduced])

  return (
    <Tag className={className}>
      <span aria-hidden="true">{out}</span>
      <span className="sr-only">{text}</span>
    </Tag>
  )
}
