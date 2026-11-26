'use client'

// Greybox sahne: yalnızca basit şekiller. Malzeme, ışık ve shader Faz 3'te.

import { useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { layout } from './layout'
import { palette } from './content'
import { scrollStore, easeInOutQuint } from './scrollStore'

const v3 = a => new THREE.Vector3(a[0], a[1], a[2])
const damp = THREE.MathUtils.damp

// --- Nokta ızgarası ---
function Lattice() {
  const geometry = useMemo(() => {
    const { x, y, z, step } = layout.latticeBounds
    const pts = []
    for (let i = x[0]; i <= x[1]; i += step)
      for (let j = y[0]; j <= y[1]; j += step)
        for (let k = z[0]; k <= z[1]; k += step) pts.push(i, j, k)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.08} color={palette.grid} sizeAttenuation />
    </points>
  )
}

// --- Sinyal hattı ve paralel kollar ---
function Signal() {
  const main = useMemo(
    () => new THREE.CatmullRomCurve3(layout.signalPath.map(v3), false, 'centripetal').getPoints(600),
    []
  )
  const branches = useMemo(
    () => layout.branches.map(b => new THREE.CatmullRomCurve3(b.map(v3), false, 'centripetal').getPoints(120)),
    []
  )
  const converge = useMemo(() => layout.skillClusters.map(c => [v3(c.center), v3(layout.contactPoint)]), [])

  return (
    <group>
      <Line points={main} color={palette.signal} lineWidth={1.5} />
      {branches.map((pts, i) => (
        <Line key={i} points={pts} color={palette.signal} lineWidth={1} transparent opacity={0.5} />
      ))}
      {converge.map((pts, i) => (
        <Line key={`c${i}`} points={pts} color={palette.signal} lineWidth={1} transparent opacity={0.35} />
      ))}
    </group>
  )
}

// --- Yolculuk düğümleri ---
function Milestones() {
  return layout.milestones.map(m => <Milestone key={m.id} m={m} />)
}

function Milestone({ m }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (m.now && ref.current) ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.25)
  })
  return (
    <group position={m.pos}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial color={m.now ? palette.signal : palette.ink} />
      </mesh>
      {/* Yıl levhası yer tutucusu — Faz 3'te zemindeki büyük rakamlar */}
      <mesh position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 1]} />
        <meshBasicMaterial color={palette.grid} transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

// --- Proje modülleri ---
function Projects() {
  return layout.projects.map(p => <ProjectCube key={p.id} p={p} />)
}

function ProjectCube({ p }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.2
  })
  return (
    <mesh ref={ref} position={p.pos}>
      <boxGeometry args={[2.4, 2.4, 2.4]} />
      <meshBasicMaterial color={palette.ink} wireframe />
    </mesh>
  )
}

// --- Yetenek kümeleri (instanced) ---
function SkillClusters() {
  const ref = useRef()
  const positions = useMemo(() => {
    const out = []
    layout.skillClusters.forEach(c => {
      const n = c.items.length
      c.items.forEach((_, i) => {
        // Fibonacci küresi
        const y = 1 - (i / Math.max(1, n - 1)) * 2
        const r = Math.sqrt(1 - y * y)
        const phi = i * Math.PI * (3 - Math.sqrt(5))
        out.push([c.center[0] + Math.cos(phi) * r * 1.6, c.center[1] + y * 1.6, c.center[2] + Math.sin(phi) * r * 1.6])
      })
    })
    return out
  }, [])

  useEffect(() => {
    const m = new THREE.Matrix4()
    positions.forEach((p, i) => ref.current.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])))
    ref.current.instanceMatrix.needsUpdate = true
  }, [positions])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, positions.length]}>
      <sphereGeometry args={[0.18, 12, 12]} />
      <meshBasicMaterial color={palette.ink} />
    </instancedMesh>
  )
}

// --- Başlangıç ve iletişim noktaları ---
function Anchors() {
  return (
    <>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.45, 24, 24]} />
        <meshBasicMaterial color={palette.signal} />
      </mesh>
      <mesh position={layout.contactPoint}>
        <sphereGeometry args={[0.6, 24, 24]} />
        <meshBasicMaterial color={palette.signal} />
      </mesh>
    </>
  )
}

// --- "Kara kedi" anları ---
// Kameraya göre konumlanır: geçiş sırasında bir köşeden içeri girip yanından süzülerek çıkar.
function Cameos() {
  return layout.cameos.map(c => <Cameo key={c.id} c={c} />)
}

const cameoTmp = { fwd: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() }

function Cameo({ c }) {
  const ref = useRef()
  const { camera } = useThree()
  useFrame((_, dt) => {
    const m = ref.current
    if (!m) return
    // Sıçramanın büyük kısmında görünür; ışınlanma hızlı olduğu için yalnızca bir an.
    const start = c.afterStop + 0.05
    const p = (scrollStore.cam - start) / 0.9
    const inWindow = p > 0 && p < 1
    const cur = damp(m.scale.x, inWindow ? 1 : 0, 12, dt)
    m.scale.setScalar(cur)
    m.visible = cur > 0.01
    if (!m.visible) return

    // Uzaktan (d=8) kameranın yanına (d=0.8) doğru geçer; yanal ofset sabit,
    // bu yüzden yaklaştıkça köşeden kadraj dışına kayar.
    const t = THREE.MathUtils.clamp(p, 0, 1)
    const d = THREE.MathUtils.lerp(8, 0.8, t)
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 8
    const halfW = halfH * camera.aspect
    camera.getWorldDirection(cameoTmp.fwd)
    cameoTmp.right.crossVectors(cameoTmp.fwd, camera.up).normalize()
    cameoTmp.up.crossVectors(cameoTmp.right, cameoTmp.fwd).normalize()
    m.position
      .copy(camera.position)
      .addScaledVector(cameoTmp.fwd, d)
      .addScaledVector(cameoTmp.right, c.corner[0] * halfW * 0.7)
      .addScaledVector(cameoTmp.up, c.corner[1] * halfH * 0.6)
    m.rotation.y += dt * 2
  })
  return (
    <mesh ref={ref} scale={0}>
      {/* Yer tutucu: Faz 3'te kişisel motif (siluet, nesne) gelecek */}
      <boxGeometry args={[0.6, 0.6, 0.6]} />
      <meshBasicMaterial color={palette.live} fog={false} />
    </mesh>
  )
}

// --- Kamera rayı ---
// Panel yerine göre odak noktasını kaydırır: panel soldaysa nesne sağda kalır.
const PANEL_OFFSET = { left: [1, 0], right: [-1, 0], center: [0, 1] }

function CameraRig({ camCurve, reduced }) {
  const { camera, size } = useThree()
  const stops = layout.stops
  const n = stops.length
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
  const focusCurve = useMemo(() => new THREE.CatmullRomCurve3(stops.map(s => v3(s.focus)), false, 'centripetal'), [stops])
  const curLook = useRef(v3(stops[0].focus))
  const first = useRef(true)
  const warp = useRef({ from: 0, to: 0, t: 1, dur: 1, jump: 0 })

  // Yalnızca geliştirmede: kamerayı konsoldan incelemek için
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return
    window.__exp = { camera, look: curLook.current }
    return () => delete window.__exp
  }, [camera])

  useFrame((_, delta) => {
    // Hedef durak değiştiyse yeni bir sıçrama başlat (o anki konumdan).
    const w = warp.current
    const target = scrollStore.target
    if (first.current || reduced) {
      w.from = w.to = scrollStore.cam = target
      w.t = 1
    } else if (target !== w.to) {
      w.from = scrollStore.cam
      w.to = target
      w.t = 0
      w.jump = Math.abs(w.to - w.from)
      // Tek durak ~0.9 sn; uzak atlamalarda biraz uzar ama 1.8 sn'yi geçmez.
      w.dur = Math.min(1.8, 0.9 + 0.22 * (w.jump - 1))
    }
    if (w.t < 1) {
      w.t = Math.min(1, w.t + delta / w.dur)
      scrollStore.cam = w.from + (w.to - w.from) * easeInOutQuint(w.t)
    }

    // Warp: hızlanırken görüş açısı kısa bir an açılır.
    const fovTarget = 50 + (w.t < 1 && w.jump >= 0.5 ? 18 * Math.sin(Math.PI * w.t) : 0)
    if (Math.abs(camera.fov - fovTarget) > 0.01) {
      camera.fov = fovTarget
      camera.updateProjectionMatrix()
    }

    const s = scrollStore.cam
    const u = THREE.MathUtils.clamp(s / (n - 1), 0, 1)
    camCurve.getPoint(u, tmp.pos)
    focusCurve.getPoint(u, tmp.look)

    // Panel ofsetini iki durak arasında yumuşakça karıştır.
    const portrait = size.width / size.height < 0.8
    const i0 = Math.floor(THREE.MathUtils.clamp(s, 0, n - 1))
    const i1 = Math.min(n - 1, i0 + 1)
    const f = THREE.MathUtils.clamp(s - i0, 0, 1)
    const o0 = portrait ? [0, 1] : PANEL_OFFSET[stops[i0].panel]
    const o1 = portrait ? [0, 1] : PANEL_OFFSET[stops[i1].panel]
    const sx = THREE.MathUtils.lerp(o0[0], o1[0], f)
    const sy = THREE.MathUtils.lerp(o0[1], o1[1], f)

    tmp.dir.subVectors(tmp.look, tmp.pos)
    const dist = tmp.dir.length()
    tmp.dir.normalize()
    tmp.right.crossVectors(tmp.dir, tmp.worldUp).normalize()
    tmp.up.crossVectors(tmp.right, tmp.dir).normalize()
    const k = Math.min(dist * (portrait ? 0.22 : 0.28), 3.5)
    tmp.look.addScaledVector(tmp.right, -sx * k).addScaledVector(tmp.up, -sy * k)

    // Konum doğrudan eğriden; bakış noktası hafif yumuşatılır ki dönüşler sertleşmesin.
    camera.position.copy(tmp.pos)
    if (first.current || reduced) {
      curLook.current.copy(tmp.look)
      first.current = false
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

export default function Scene({ reduced }) {
  const [dpr, setDpr] = useState([1, 2])
  const camCurve = useMemo(
    () => new THREE.CatmullRomCurve3(layout.stops.map(s => v3(s.cam)), false, 'centripetal'),
    []
  )

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 50, near: 0.1, far: 140, position: layout.stops[0].cam }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <color attach="background" args={[palette.void]} />
      <fog attach="fog" args={[palette.void, 10, 70]} />
      <CameraRig camCurve={camCurve} reduced={reduced} />
      <Lattice />
      <Signal />
      <Anchors />
      <Milestones />
      <Projects />
      <SkillClusters />
      <Cameos />
    </Canvas>
  )
}
