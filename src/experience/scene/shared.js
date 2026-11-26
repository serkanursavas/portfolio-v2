import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { layout } from '../layout'

export const v3 = a => new THREE.Vector3(a[0], a[1], a[2])
export const damp = THREE.MathUtils.damp
export const clamp01 = x => Math.min(1, Math.max(0, x))
export const stopIndexOf = id => layout.stops.findIndex(s => s.id === id)

// Sahne genelinde paylaşılan efekt durumu (kamera yazar, nesneler okur).
export const fx = {
  intro: 0, // 0→1 açılış (monitör ısınır)
  warp: 0, // ışınlanma şiddeti 0..1
  flash: 0, // dünya geçişi parlaması 0..1
}

// Tekrarlanabilir rastgelelik — her açılışta aynı anakart çizilsin.
export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// next/font'un verdiği gerçek font ailesi adını CSS değişkeninden okur.
export function fontFamily(varName, fallback = 'monospace') {
  if (typeof document === 'undefined') return fallback
  const root = document.querySelector('.exp-root')
  const v = root && getComputedStyle(root).getPropertyValue(varName).trim()
  return v ? `${v}, ${fallback}` : fallback
}

async function ensureFonts(families) {
  try {
    await Promise.all(families.map(f => document.fonts.load(`40px ${f}`)))
    await document.fonts.ready
  } catch {
    // Font yüklenemezse yedek fontla çizilir.
  }
}

export function makeCanvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Fontlar yüklendikten sonra canvas'a çizilen statik doku (etiketler için).
export function useCanvasTexture(w, h, draw, deps) {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let t
    let dead = false
    const crt = fontFamily('--font-crt')
    const mono = fontFamily('--font-geist-mono')
    ensureFonts([crt, mono]).then(() => {
      if (dead) return
      t = makeCanvasTexture(w, h, (ctx, cw, ch) => draw(ctx, cw, ch, { crt, mono }))
      setTex(t)
    })
    return () => {
      dead = true
      t?.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return tex
}

export const GLYPHS = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ<>/\\=+*#%$&@{}[]|:;~^?!0101ACEF'

// Dünyalar arası kesintili kamera rayı: aynı dünyadaki duraklar Catmull-Rom ile,
// dünya değiştiren aralıklar doğrusal (parlamanın altında kalır).
export class Rail {
  constructor(stops, key) {
    this.n = stops.length
    this.pts = stops.map(s => v3(s[key]))
    this.runOf = []
    this.runs = []
    let start = 0
    for (let i = 1; i <= this.n; i++) {
      if (i === this.n || stops[i].world !== stops[start].world) {
        const pts = this.pts.slice(start, i)
        this.runs.push({
          start,
          len: i - 1 - start,
          curve: pts.length > 1 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : null,
        })
        for (let j = start; j < i; j++) this.runOf[j] = this.runs.length - 1
        start = i
      }
    }
  }

  getPoint(s, out) {
    const c = Math.min(this.n - 1, Math.max(0, s))
    const i0 = Math.floor(c)
    const i1 = Math.min(this.n - 1, i0 + 1)
    const f = c - i0
    if (i0 === i1 || f === 0) return out.copy(this.pts[i0])
    const r0 = this.runOf[i0]
    if (r0 === this.runOf[i1]) {
      const run = this.runs[r0]
      return run.curve.getPoint((c - run.start) / run.len, out)
    }
    return out.lerpVectors(this.pts[i0], this.pts[i1], f)
  }
}
