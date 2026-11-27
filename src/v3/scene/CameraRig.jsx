'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { layout } from '../layout'
import { scrollStore, easeInOutQuint } from '../scrollStore'
import { Rail, damp, fx, v3 } from './shared'

// Panel yerine göre odak noktasını kaydırır: panel soldaysa nesne sağda kalır.
const PANEL_OFFSET = { left: [1, 0], right: [-1, 0], center: [0, 1] }

export default function CameraRig({ reduced, onReady }) {
  const { camera, size } = useThree()
  const stops = layout.stops
  const n = stops.length
  const camRail = useMemo(() => new Rail(stops, 'cam'), [stops])
  const focusRail = useMemo(() => new Rail(stops, 'focus'), [stops])
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      worldUp: new THREE.Vector3(0, 1, 0),
    }),
    []
  )
  const curLook = useRef(v3(stops[0].focus))
  const frames = useRef(0)
  const warp = useRef({ from: 0, to: 0, t: 1, dur: 1, jump: 0 })

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return
    // Yalnızca geliştirmede: kamerayı konsoldan incelemek için
    window.__exp = { camera, look: curLook.current }
    return () => delete window.__exp
  }, [camera])

  useFrame((_, delta) => {
    const first = frames.current === 0
    frames.current++
    if (frames.current === 3) onReady?.()
    scrollStore.reduced = reduced

    // Açılış: monitör ısınır, kamera geri çekilir.
    fx.intro = reduced ? 1 : Math.min(1, fx.intro + delta / 2.6)
    const introEase = 1 - Math.pow(1 - fx.intro, 3)

    // Hedef durak değiştiyse yeni bir ışınlanma başlat (o anki konumdan).
    const w = warp.current
    const target = scrollStore.target
    if (first || reduced) {
      w.from = w.to = scrollStore.cam = target
      w.t = 1
    } else if (target !== w.to) {
      w.from = scrollStore.cam
      w.to = target
      w.t = 0
      // Kamera konumu değişmiyorsa (terminal adımları) görüş açısı da oynamasın
      w.jump = camRail.pts[Math.round(w.from)].distanceTo(camRail.pts[w.to]) > 0.05 ? Math.abs(w.to - w.from) : 0
      w.dur = Math.min(1.8, 0.9 + 0.22 * (w.jump - 1))
    }
    if (w.t < 1) {
      w.t = Math.min(1, w.t + delta / w.dur)
      scrollStore.cam = w.from + (w.to - w.from) * easeInOutQuint(w.t)
    }

    const s = scrollStore.cam
    const i0 = Math.floor(THREE.MathUtils.clamp(s, 0, n - 1))
    const i1 = Math.min(n - 1, i0 + 1)
    const f = THREE.MathUtils.clamp(s - i0, 0, 1)

    // Işınlanma sırasında görüş açısı kısa bir an açılır.
    const warpAmt = w.t < 1 && w.jump >= 0.5 ? Math.sin(Math.PI * w.t) : 0
    const fovTarget = 50 + warpAmt * 16
    if (Math.abs(camera.fov - fovTarget) > 0.01) {
      camera.fov = fovTarget
      camera.updateProjectionMatrix()
    }

    camRail.getPoint(s, tmp.pos)
    focusRail.getPoint(s, tmp.look)

    // Panel ofsetini iki durak arasında yumuşakça karıştır.
    const portrait = size.width / size.height < 0.8
    const o0 = portrait ? [0, 1] : PANEL_OFFSET[stops[i0].panel]
    const o1 = portrait ? [0, 1] : PANEL_OFFSET[stops[i1].panel]
    const sx = THREE.MathUtils.lerp(o0[0], o1[0], f)
    const sy = THREE.MathUtils.lerp(o0[1], o1[1], f)

    tmp.dir.subVectors(tmp.look, tmp.pos)
    const dist = tmp.dir.length()
    tmp.dir.normalize()
    tmp.right.crossVectors(tmp.dir, tmp.worldUp).normalize()
    tmp.up.crossVectors(tmp.right, tmp.dir).normalize()
    const k = Math.min(dist * (portrait ? 0.2 : 0.26), 3)
    tmp.look.addScaledVector(tmp.right, -sx * k).addScaledVector(tmp.up, -sy * k)

    // Dikey ekranda (telefon) yatay görüş daralır; sahne sığsın diye kamera
    // odak noktasından orantılı olarak geri çekilir.
    // Monitör yakın çekimi (açılış) ekran genişliğinin sığması için daha fazla geri çekilir.
    const aspect = size.width / size.height
    if (aspect < 1) {
      const a = Math.max(aspect, 0.3)
      const factorOf = st => (st.crt === 'boot' || st.shell ? 1.6 / a : 1.05 / a)
      const back = Math.min(4, THREE.MathUtils.lerp(factorOf(stops[i0]), factorOf(stops[i1]), f))
      if (back > 1) tmp.pos.sub(tmp.look).multiplyScalar(back).add(tmp.look)
    }

    // Açılışta kamera monitöre yakından başlar ve geri çekilir.
    if (introEase < 1) tmp.pos.lerpVectors(tmp.look, tmp.pos, 0.45 + 0.55 * introEase)

    camera.position.copy(tmp.pos)
    if (first || reduced) {
      curLook.current.copy(tmp.look)
    } else {
      const l = 10
      curLook.current.set(
        damp(curLook.current.x, tmp.look.x, l, delta),
        damp(curLook.current.y, tmp.look.y, l, delta),
        damp(curLook.current.z, tmp.look.z, l, delta)
      )
    }
    camera.lookAt(curLook.current)
  })
  return null
}
