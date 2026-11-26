'use client'

// Bilgisayarın içi: anakart, devre hatları, dağınık bileşenler ve ana veri yolu.

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { INSIDE_Y, layout } from '../layout'
import { palette } from '../content'
import { scrollStore } from '../scrollStore'
import { fx, rng, v3 } from './shared'

const { zStart, zEnd } = layout.insideRange
const zMid = (zStart + zEnd) / 2
const zLen = zStart - zEnd

// Özel nesnelerin (çip, kart, RAM) çevresi boş kalsın
const reserved = [
  ...layout.milestones.map(m => ({ x: m.pos[0], z: m.pos[2], r: 2.4 })),
  ...layout.projects.map(p => ({ x: p.pos[0], z: p.pos[2], r: 2.6 })),
  ...layout.ramSticks.map(s => ({ x: s.pos[0], z: s.pos[2], r: 2.4 })),
]
const isFree = (x, z, pad = 0) => Math.abs(x) > 1.3 + pad && reserved.every(o => Math.hypot(o.x - x, o.z - z) > o.r + pad)

// ─── Devre hatları ───────────────────────────────────────────────
const traceVertex = /* glsl */ `
  attribute float aDist;
  attribute float aSeed;
  varying float vDist;
  varying float vSeed;
  varying float vFade;
  void main() {
    vDist = aDist;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vFade = 1.0 - smoothstep(14.0, 46.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const traceFragment = /* glsl */ `
  uniform float uTime;
  uniform float uBoost;
  uniform vec3 uBase;
  uniform vec3 uHot;
  varying float vDist;
  varying float vSeed;
  varying float vFade;
  void main() {
    float band = fract(vDist * 0.12 - uTime * (0.25 + vSeed * 0.35) + vSeed * 7.0);
    float hot = smoothstep(0.93, 1.0, band) * (0.6 + 0.4 * vSeed) + uBoost * 0.25;
    vec3 col = mix(uBase, uHot, clamp(hot, 0.0, 1.0));
    gl_FragColor = vec4(col, (0.55 + hot * 0.45) * vFade);
    #include <colorspace_fragment>
  }
`

function Traces() {
  const { geometry, material, vias } = useMemo(() => {
    const r = rng(42)
    const pos = []
    const dist = []
    const seed = []
    const vias = []
    const step = 0.5
    const snap = v => Math.round(v / step) * step
    for (let n = 0; n < 220; n++) {
      let x = snap((r() * 2 - 1) * 15)
      let z = snap(zEnd + r() * zLen)
      if (!isFree(x, z)) continue
      const s = r()
      let d = 0
      let horizontal = r() < 0.5
      vias.push([x, z])
      const segs = 2 + Math.floor(r() * 4)
      for (let k = 0; k < segs; k++) {
        const len = (1 + Math.floor(r() * 7)) * step * (r() < 0.5 ? -1 : 1)
        const diag = r() < 0.18
        const nx = horizontal || diag ? x + len : x
        const nz = !horizontal || diag ? z + len : z
        if (!isFree(nx, nz, -0.4)) break
        pos.push(x, INSIDE_Y + 0.006, z, nx, INSIDE_Y + 0.006, nz)
        const l = Math.hypot(nx - x, nz - z)
        dist.push(d, d + l)
        seed.push(s, s)
        d += l
        x = nx
        z = nz
        horizontal = !horizontal
      }
      vias.push([x, z])
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1))
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: traceVertex,
      fragmentShader: traceFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uBoost: { value: 0 },
        uBase: { value: new THREE.Color(palette.trace) },
        uHot: { value: new THREE.Color(palette.accent) },
      },
    })
    return { geometry: g, material: m, vias }
  }, [])

  const viaRef = useRef()
  useEffect(() => {
    const m = new THREE.Matrix4()
    vias.forEach(([x, z], i) => viaRef.current.setMatrixAt(i, m.makeTranslation(x, INSIDE_Y + 0.01, z)))
    viaRef.current.instanceMatrix.needsUpdate = true
  }, [vias])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material]
  )

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = scrollStore.reduced ? 0 : clock.elapsedTime
    material.uniforms.uBoost.value = fx.warp
  })

  return (
    <group>
      <lineSegments geometry={geometry} material={material} frustumCulled={false} />
      <instancedMesh ref={viaRef} args={[undefined, undefined, vias.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.07, 0.07, 0.012, 10]} />
        <meshStandardMaterial color="#6f5a37" metalness={0.6} roughness={0.4} />
      </instancedMesh>
    </group>
  )
}

// ─── Dağınık bileşenler ──────────────────────────────────────────
function Components() {
  const chips = useRef()
  const caps = useRef()
  const { chipList, capList } = useMemo(() => {
    const r = rng(7)
    const chipList = []
    const capList = []
    for (let i = 0; i < 260 && chipList.length < 110; i++) {
      const x = (r() * 2 - 1) * 15
      const z = zEnd + r() * zLen
      if (!isFree(x, z, 0.6)) continue
      chipList.push({ x, z, w: 0.4 + r() * 1.0, d: 0.3 + r() * 0.8, h: 0.08 + r() * 0.12, rot: r() < 0.5 ? 0 : Math.PI / 2 })
    }
    for (let i = 0; i < 200 && capList.length < 70; i++) {
      const x = (r() * 2 - 1) * 15
      const z = zEnd + r() * zLen
      if (!isFree(x, z, 0.4)) continue
      capList.push({ x, z, rad: 0.1 + r() * 0.12, h: 0.25 + r() * 0.35 })
    }
    return { chipList, capList }
  }, [])

  useEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3()
    const p = new THREE.Vector3()
    chipList.forEach((c, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.rot)
      chips.current.setMatrixAt(i, m.compose(p.set(c.x, INSIDE_Y + c.h / 2, c.z), q, s.set(c.w, c.h, c.d)))
    })
    chips.current.instanceMatrix.needsUpdate = true
    q.identity()
    capList.forEach((c, i) => {
      caps.current.setMatrixAt(i, m.compose(p.set(c.x, INSIDE_Y + c.h / 2, c.z), q, s.set(c.rad, c.h, c.rad)))
    })
    caps.current.instanceMatrix.needsUpdate = true
  }, [chipList, capList])

  return (
    <group>
      <instancedMesh ref={chips} args={[undefined, undefined, chipList.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={palette.chip} roughness={0.55} metalness={0.25} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, capList.length]} frustumCulled={false}>
        <cylinderGeometry args={[1, 1, 1, 16]} />
        <meshStandardMaterial color="#34465b" roughness={0.45} metalness={0.5} />
      </instancedMesh>
    </group>
  )
}

// ─── Ana veri yolu ───────────────────────────────────────────────
function Bus() {
  const flow = useRef()
  const points = useMemo(() => layout.bus.map(v3), [])
  const side = useMemo(
    () => [-0.18, 0.18].map(o => points.map(p => new THREE.Vector3(p.x + o, p.y, p.z))),
    [points]
  )
  const taps = useMemo(() => layout.busTaps.flat().map(v3), [])
  useFrame((_, dt) => {
    if (flow.current && !scrollStore.reduced) flow.current.material.dashOffset -= dt * (1.4 + fx.warp * 10)
  })
  return (
    <group>
      {side.map((pts, i) => (
        <Line key={i} points={pts} color={palette.accent} lineWidth={1} transparent opacity={0.3} />
      ))}
      <Line points={taps} segments color={palette.accent} lineWidth={1.2} transparent opacity={0.45} />
      <Line ref={flow} points={points} color={palette.accent} lineWidth={2.2} dashed dashSize={0.6} gapSize={2.6} toneMapped={false} />
    </group>
  )
}

export default function Board() {
  return (
    <group>
      <mesh position={[0, INSIDE_Y, zMid]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[44, zLen + 20]} />
        <meshStandardMaterial color={palette.pcb} roughness={0.85} metalness={0.1} />
      </mesh>
      <Traces />
      <Components />
      <Bus />
    </group>
  )
}
