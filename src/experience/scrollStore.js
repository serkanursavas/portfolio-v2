// DOM scroll'u ile 3D sahne arasındaki paylaşılan durum.
// React state değil: her karede okunur, yeniden render tetiklemez.
export const scrollStore = {
  // Yumuşatılmış durak konumu (ör. 3.0 = 4. durakta duruyor, 3.5 = 4→5 yolunda).
  stop: 0,
}

// Her panel aralığının başında ve sonunda kamera bekler, ortada yol alır.
export function easeStop(raw) {
  const i = Math.floor(raw)
  const f = raw - i
  const t = Math.min(1, Math.max(0, (f - 0.15) / 0.7))
  return i + t * t * (3 - 2 * t)
}
