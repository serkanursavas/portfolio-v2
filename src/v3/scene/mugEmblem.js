import * as THREE from 'three'

// Beyaz kupanın çıkartması: kırmızı-siyah Tracer 7 tarzı sport-touring silueti.
// Kendi çizimimiz; marka adı ya da logo yok. Sağa bakar.
const RED = '#D7261E'
const BLACK = '#141414'
const GREY = '#5b6068'
const MUG = '#F3F1EC'

function poly(ctx, pts, P, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(...P(x, y)) : ctx.moveTo(...P(x, y))))
  ctx.closePath()
  ctx.fill()
}

function bar(ctx, a, b, w, P, color) {
  ctx.strokeStyle = color
  ctx.lineWidth = w
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(...P(...a))
  ctx.lineTo(...P(...b))
  ctx.stroke()
}

export function drawTracer(ctx, cx, cy, s) {
  const P = (x, y) => [cx + (x - 200) * s, cy + (y - 110) * s]

  // Tekerlekler: kalın siyah lastik, gri jant, ince kırmızı jant şeridi
  ;[[92, 168], [308, 168]].forEach(([x, y]) => {
    const [px, py] = P(x, y)
    ctx.fillStyle = BLACK
    ctx.beginPath()
    ctx.arc(px, py, 46 * s, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = GREY
    ctx.beginPath()
    ctx.arc(px, py, 31 * s, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = RED
    ctx.lineWidth = 3 * s
    ctx.beginPath()
    ctx.arc(px, py, 33 * s, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = BLACK
    ctx.beginPath()
    ctx.arc(px, py, 9 * s, 0, Math.PI * 2)
    ctx.fill()
  })

  // Ön çatal, salıncak, arka şase
  bar(ctx, [266, 74], [308, 168], 11 * s, P, BLACK)
  bar(ctx, [158, 140], [92, 168], 12 * s, P, BLACK)
  bar(ctx, [124, 94], [158, 122], 8 * s, P, BLACK)

  // Motor bloğu ve motor altındaki kısa egzoz
  poly(ctx, [[152, 116], [240, 112], [256, 150], [164, 160]], P, BLACK)
  poly(ctx, [[176, 158], [244, 156], [248, 168], [182, 170]], P, '#2a2a2a')

  // Sele altı yan kapak (siyah): sele ile motoru birleştirir
  poly(ctx, [[198, 90], [118, 94], [142, 118], [202, 116]], P, BLACK)
  // Arka plaka taşıyıcı
  bar(ctx, [100, 96], [84, 122], 5 * s, P, BLACK)

  // Sele (siyah) ve ince, yukarı kalkık kuyruk (kırmızı) + stop lambası
  poly(ctx, [[200, 66], [150, 76], [112, 80], [116, 92], [196, 92]], P, BLACK)
  poly(ctx, [[150, 77], [84, 66], [66, 70], [70, 78], [118, 98], [152, 94]], P, RED)
  poly(ctx, [[66, 70], [60, 73], [68, 78]], P, '#8c0f0a')

  // Köşeli depo (kırmızı, siyah alt panel)
  poly(ctx, [[268, 70], [234, 54], [200, 62], [192, 92], [262, 100]], P, RED)
  poly(ctx, [[262, 100], [192, 92], [196, 110], [250, 112]], P, BLACK)

  // Keskin ön kaporta (kırmızı), siyah yan panel ve LED far çizgisi
  poly(ctx, [[338, 104], [324, 64], [298, 46], [270, 68], [264, 108], [292, 124], [328, 120]], P, RED)
  poly(ctx, [[300, 92], [270, 96], [272, 116], [292, 124], [318, 118]], P, BLACK)
  bar(ctx, [318, 92], [338, 102], 5 * s, P, '#f2f2f2')

  // Ön çamurluk
  poly(ctx, [[282, 132], [316, 120], [342, 134], [334, 138], [314, 128], [288, 138]], P, BLACK)

  // Uzun ön cam (füme)
  poly(ctx, [[298, 46], [314, 8], [326, 12], [324, 64]], P, 'rgba(20,20,20,0.75)')

  // Dik gidon (çatal üstüne bağlı) ve kaportadan çıkan ayna
  bar(ctx, [270, 72], [262, 54], 6 * s, P, BLACK)
  bar(ctx, [262, 56], [246, 36], 6 * s, P, BLACK)
  bar(ctx, [302, 50], [306, 30], 3 * s, P, BLACK)
  poly(ctx, [[298, 30], [318, 24], [316, 34]], P, BLACK)
}

export function mugTexture(fontFamily) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = MUG
  ctx.fillRect(0, 0, c.width, c.height)
  drawTracer(ctx, 512, 112, 0.7)
  ctx.fillStyle = BLACK
  ctx.font = `24px ${fontFamily}`
  ctx.textAlign = 'center'
  ctx.fillText('RIDE · CODE', 512, 236)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
