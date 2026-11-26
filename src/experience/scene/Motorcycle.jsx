'use client'

// "Kara kedi": sport motosiklet silueti. Dolu şekiller (bisiklet gibi durmasın diye
// ince çizgi yok), kalın lastikler, ön farın kehribar hüzmesi, arkada stop lambası.
// Projelerden yeteneklere geçerken anakartın üzerinden bir kez geçip kaybolur.

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../content'
import { scrollStore } from '../scrollStore'

// Yan profil, +x ileri. Birim: yaklaşık 2 m uzunluk.
const BODY = [
  [0.86, 0.66], // burun
  [0.74, 0.9], // ön cam üstü
  [0.5, 0.94],
  [0.34, 0.86], // depo önü
  [0.1, 0.92], // depo üstü
  [-0.12, 0.84],
  [-0.2, 0.76], // sele başı
  [-0.48, 0.8],
  [-0.78, 0.96], // kalkık kuyruk
  [-0.9, 0.96],
  [-0.82, 0.84],
  [-0.56, 0.7],
  [-0.38, 0.6],
  [-0.24, 0.42], // salıncak pivotu
  [0.02, 0.28], // motor altı
  [0.32, 0.3],
  [0.48, 0.42], // alt kaporta
  [0.66, 0.5],
]

const quad = (a, b, w) => {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const l = Math.hypot(dx, dy)
  const nx = (-dy / l) * (w / 2)
  const ny = (dx / l) * (w / 2)
  return [
    [a[0] + nx, a[1] + ny],
    [b[0] + nx, b[1] + ny],
    [b[0] - nx, b[1] - ny],
    [a[0] - nx, a[1] - ny],
  ]
}

const shapeOf = pts => {
  const s = new THREE.Shape()
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  s.closePath()
  return s
}

const REAR = [-0.68, 0.33]
const FRONT = [0.72, 0.33]
const R = 0.33

function useBikeGeometry() {
  return useMemo(() => {
    const body = new THREE.ShapeGeometry(shapeOf(BODY))
    const swingarm = new THREE.ShapeGeometry(shapeOf(quad([-0.26, 0.45], REAR, 0.08)))
    const fork = new THREE.ShapeGeometry(shapeOf(quad([0.6, 0.82], FRONT, 0.07)))
    const exhaust = new THREE.ShapeGeometry(shapeOf(quad([-0.3, 0.5], [-0.72, 0.64], 0.09)))
    const bar = new THREE.ShapeGeometry(shapeOf(quad([0.52, 0.9], [0.4, 0.95], 0.04)))
    const tire = new THREE.RingGeometry(R * 0.66, R, 40)
    const rim = new THREE.RingGeometry(R * 0.6, R * 0.66, 40)
    const disc = new THREE.CircleGeometry(R * 0.42, 24)
    // Ön far hüzmesi: ileri doğru genişleyen yarı saydam üçgen
    const beam = new THREE.ShapeGeometry(shapeOf([[0.86, 0.68], [2.6, 0.95], [2.6, 0.2]]))
    return { body, swingarm, fork, exhaust, bar, tire, rim, disc, beam }
  }, [])
}

export default function Motorcycle({ c }) {
  const g = useBikeGeometry()
  const ref = useRef()
  const rear = useRef()
  const front = useRef()
  const state = useRef({ prev: null, t0: -100 })
  const DURATION = 1.9
  const [a, b] = c.path

  useFrame(({ clock }, dt) => {
    const o = ref.current
    const s = state.current
    const cam = scrollStore.cam
    const edge = c.afterStop + 0.5
    // Kamera geçişin ortasını hangi yönde aşarsa aşsın motosiklet bir kez geçer.
    if (s.prev !== null && !scrollStore.reduced && (s.prev - edge) * (cam - edge) < 0) s.t0 = clock.elapsedTime
    s.prev = cam

    const p = (clock.elapsedTime - s.t0) / DURATION
    o.visible = p >= 0 && p <= 1
    if (!o.visible) return
    o.position.set(a[0] + (b[0] - a[0]) * p, a[1], a[2] + (b[2] - a[2]) * p)
    rear.current.rotation.z -= dt * 18
    front.current.rotation.z -= dt * 18
  })

  const ink = palette.ink
  return (
    <group ref={ref} visible={false} scale={1.45}>
      <mesh geometry={g.beam} position={[0, 0, -0.004]}>
        <meshBasicMaterial fog={false} color={palette.accent} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh geometry={g.body}>
        <meshBasicMaterial fog={false} color={ink} />
      </mesh>
      {[
        [g.swingarm, -0.001],
        [g.exhaust, -0.001],
        [g.bar, -0.001],
        [g.fork, 0.001],
      ].map(([geo, z], i) => (
        <mesh key={i} geometry={geo} position={[0, 0, z]}>
          <meshBasicMaterial fog={false} color={palette.muted} />
        </mesh>
      ))}
      {[
        [REAR, rear],
        [FRONT, front],
      ].map(([pos, wheelRef], i) => (
        <group key={i} position={[pos[0], pos[1], -0.003]} ref={wheelRef}>
          <mesh geometry={g.tire}>
            <meshBasicMaterial fog={false} color="#0b0f14" />
          </mesh>
          <mesh geometry={g.rim}>
            <meshBasicMaterial fog={false} color={ink} />
          </mesh>
          <mesh geometry={g.disc}>
            <meshBasicMaterial fog={false} color={palette.muted} />
          </mesh>
          {/* Lastik dış hattı — koyu zeminde okunması için */}
          <mesh>
            <ringGeometry args={[R, R + 0.018, 40]} />
            <meshBasicMaterial fog={false} color={ink} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.82, 0.69, 0.002]}>
        <circleGeometry args={[0.045, 16]} />
        <meshBasicMaterial fog={false} color="#ffd9a0" toneMapped={false} />
      </mesh>
      <mesh position={[-0.86, 0.92, 0.002]}>
        <circleGeometry args={[0.03, 12]} />
        <meshBasicMaterial fog={false} color={palette.tail} toneMapped={false} />
      </mesh>
    </group>
  )
}
