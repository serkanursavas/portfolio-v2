// DOM scroll'u ile 3D sahne arasındaki paylaşılan durum.
// React state değil: her karede okunur, yeniden render tetiklemez.
export const scrollStore = {
  // Scroll'un oturduğu durak (tam sayı). DOM yazar.
  target: 0,
  // Kameranın ray üzerindeki anlık konumu (ör. 3.4 = 4→5 sıçramasında). Sahne yazar.
  cam: 0,
  // prefers-reduced-motion — sahnedeki sürpriz hareketleri kapatır.
  reduced: false,
}

// Işınlanma eğrisi: yavaş kalkış, ortada çok hızlı, yumuşak iniş.
export function easeInOutQuint(t) {
  return t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2
}
