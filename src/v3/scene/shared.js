import * as THREE from 'three'

export const v3 = a => new THREE.Vector3(a[0], a[1], a[2])
export const damp = THREE.MathUtils.damp

// Sahne genelinde paylaşılan efekt durumu (kamera yazar, nesneler okur).
export const fx = {
  intro: 0, // 0→1 açılış (monitör ısınır)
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

export const GLYPHS = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ<>/\\=+*#%$&@{}[]|:;~^?!0101ACEF'

// Kamera rayı: durak noktalarından geçen yumuşak eğri. getPoint(2) tam 3. duraktadır.
// (Terminal adımları aynı noktayı paylaşır; three.js çakışan noktaları güvenle işler.)
export class Rail {
  constructor(stops, key) {
    this.n = stops.length
    this.pts = stops.map(s => v3(s[key]))
    this.curve = new THREE.CatmullRomCurve3(this.pts, false, 'centripetal')
  }

  getPoint(s, out) {
    const c = Math.min(this.n - 1, Math.max(0, s))
    if (Number.isInteger(c)) return out.copy(this.pts[c])
    return this.curve.getPoint(c / (this.n - 1), out)
  }
}
