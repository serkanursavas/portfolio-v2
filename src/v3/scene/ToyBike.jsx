'use client'

// Masadaki küçük, parçalardan yapılmış oyuncak sport-touring motor:
// yüksek ön cam, yarım kaporta, dik gidon, kısa kuyruk. Marka adı ya da logo yok.
// Yan profili giriş kamerasına bakacak şekilde, küçük bir zemin plakası üzerinde durur.

import { useMemo } from 'react'
import * as THREE from 'three'
import { desk } from '../layout'

const BODY = '#2B4F8C'
const DARK = '#15181d'
const GREY = '#4a5563'
const CHROME = '#aeb5bf'

const plastic = color => ({ color, roughness: 0.32, metalness: 0.05 })

function Box({ size, pos, rot = [0, 0, 0], color, ...mat }) {
  return (
    <mesh position={pos} rotation={rot}>
      <boxGeometry args={size} />
      <meshStandardMaterial {...plastic(color)} {...mat} />
    </mesh>
  )
}

// Üstteki küçük tıpalar oyuncak parça hissini verir
function Studs({ at, rows, cols, color, step = 0.06 }) {
  const pts = useMemo(() => {
    const out = []
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) out.push([at[0] + (c - (cols - 1) / 2) * step, at[1], at[2] + (r - (rows - 1) / 2) * step])
    return out
  }, [at, rows, cols, step])
  return pts.map((p, i) => (
    <mesh key={i} position={p}>
      <cylinderGeometry args={[0.02, 0.02, 0.02, 12]} />
      <meshStandardMaterial {...plastic(color)} />
    </mesh>
  ))
}

function Wheel({ x }) {
  return (
    <group position={[x, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.17, 0.17, 0.09, 24]} />
        <meshStandardMaterial color={DARK} roughness={0.8} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.095, 0.095, 0.095, 6]} />
        <meshStandardMaterial color={CHROME} roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  )
}

export default function ToyBike() {
  const [x, y, z] = desk.bike
  return (
    <group position={[x, y, z]} rotation={[0, desk.bikeRotation, 0]} scale={0.6}>
      {/* Zemin plakası */}
      <Box size={[1.05, 0.04, 0.42]} pos={[0, 0.02, 0]} color="#3b4452" />
      <Studs at={[0, 0.05, 0]} rows={3} cols={15} color="#3b4452" step={0.068} />

      <group position={[0, 0.04, 0]}>
        <Wheel x={-0.36} />
        <Wheel x={0.38} />
        {/* Salıncak ve ön çatal */}
        <Box size={[0.32, 0.04, 0.05]} pos={[-0.2, 0.2, 0]} rot={[0, 0, 0.12]} color={GREY} />
        <Box size={[0.04, 0.3, 0.05]} pos={[0.33, 0.31, 0]} rot={[0, 0, -0.38]} color={CHROME} metalness={0.7} />
        {/* Motor bloğu ve egzoz */}
        <Box size={[0.36, 0.17, 0.15]} pos={[0.02, 0.23, 0]} color={GREY} />
        <mesh position={[-0.2, 0.16, 0.08]} rotation={[0, 0, Math.PI / 2 - 0.15]}>
          <cylinderGeometry args={[0.032, 0.032, 0.22, 12]} />
          <meshStandardMaterial color={CHROME} roughness={0.25} metalness={0.85} />
        </mesh>
        {/* Depo, sele, kısa kuyruk */}
        <Box size={[0.26, 0.13, 0.19]} pos={[0.08, 0.39, 0]} color={BODY} />
        <Studs at={[0.08, 0.465, 0]} rows={2} cols={2} color={BODY} />
        <Box size={[0.24, 0.06, 0.15]} pos={[-0.15, 0.37, 0]} color={DARK} />
        <Box size={[0.16, 0.07, 0.13]} pos={[-0.33, 0.41, 0]} rot={[0, 0, 0.22]} color={BODY} />
        <Box size={[0.03, 0.03, 0.08]} pos={[-0.41, 0.43, 0]} color="#ff5a4d" emissive="#ff3b2e" emissiveIntensity={0.6} />
        {/* Yarım kaporta, far, yüksek ön cam, dik gidon */}
        <Box size={[0.17, 0.22, 0.21]} pos={[0.27, 0.42, 0]} rot={[0, 0, -0.32]} color={BODY} />
        <Box size={[0.03, 0.05, 0.13]} pos={[0.365, 0.43, 0]} rot={[0, 0, -0.32]} color="#fff4dd" emissive="#fff1d6" emissiveIntensity={0.5} />
        <Box size={[0.02, 0.19, 0.17]} pos={[0.31, 0.6, 0]} rot={[0, 0, -0.42]} color="#9fd0ff" transparent opacity={0.45} />
        <Box size={[0.03, 0.08, 0.03]} pos={[0.2, 0.55, 0]} color={DARK} />
        <Box size={[0.03, 0.03, 0.32]} pos={[0.19, 0.6, 0]} color={DARK} />
      </group>
    </group>
  )
}

// Kupanın üzerindeki çıkartma: yeşil sport-touring silueti (marka yok)
export function drawBikeEmblem(ctx, cx, cy, s, color) {
  const P = (x, y) => [cx + (x - 190) * s, cy + (y - 110) * s]
  ctx.fillStyle = color
  ctx.strokeStyle = color
  ctx.lineWidth = 6 * s
  ctx.beginPath()
  ;[
    [330, 95], [312, 34], [292, 36], [276, 62], [250, 72], [205, 66], [168, 76], [146, 92], [96, 88],
    [58, 74], [44, 80], [62, 104], [118, 120], [150, 150], [232, 150], [268, 128], [318, 118],
  ].forEach(([x, y], i) => (i ? ctx.lineTo(...P(x, y)) : ctx.moveTo(...P(x, y))))
  ctx.closePath()
  ctx.fill()
  // Dik gidon
  ctx.beginPath()
  ctx.moveTo(...P(262, 62))
  ctx.lineTo(...P(246, 40))
  ctx.stroke()
  // Tekerlekler
  ;[[96, 166], [300, 166]].forEach(([x, y]) => {
    const [px, py] = P(x, y)
    ctx.beginPath()
    ctx.arc(px, py, 42 * s, 0, Math.PI * 2)
    ctx.lineWidth = 12 * s
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(px, py, 10 * s, 0, Math.PI * 2)
    ctx.fill()
  })
}

export const emblemTexture = (fontFamily, color) => {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#1b2330'
  ctx.fillRect(0, 0, c.width, c.height)
  drawBikeEmblem(ctx, 512, 104, 0.62, color)
  ctx.fillStyle = color
  ctx.font = `28px ${fontFamily}`
  ctx.textAlign = 'center'
  ctx.fillText('RIDE · CODE', 512, 222)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
