'use client'

// Anakart üzerindeki durak nesneleri: yolculuk çipleri, proje kartları, RAM modülleri.
// Okunması gereken metin HTML panellerde; buradaki etiketler çipin üstüne basılmış gibi dekoratif.

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { layout } from '../layout'
import { palette, t } from '../content'
import { scrollStore } from '../scrollStore'
import { damp, stopIndexOf, useCanvasTexture } from './shared'

const C = {
  ink: new THREE.Color(palette.ink),
  muted: new THREE.Color(palette.muted),
  accent: new THREE.Color(palette.accent),
  dark: new THREE.Color('#5c6878'),
}
const BOARD = '#173446'

function useActive(index) {
  const k = useRef(0)
  return (dt, override) => {
    k.current = damp(k.current, override ?? (scrollStore.target === index ? 1 : 0), 5, dt)
    return k.current
  }
}

function Edges({ size, glowRef }) {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...size)), [size])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <lineSegments ref={glowRef} geometry={geo}>
      <lineBasicMaterial color={palette.accent} transparent opacity={0} toneMapped={false} />
    </lineSegments>
  )
}

// ─── Yolculuk çipi ───────────────────────────────────────────────
function Pins({ s }) {
  const ref = useRef()
  const per = Math.max(4, Math.floor((s - 0.2) / 0.16))
  useEffect(() => {
    const m = new THREE.Matrix4()
    let i = 0
    for (let side = 0; side < 4; side++) {
      for (let k = 0; k < per; k++) {
        const a = (k - (per - 1) / 2) * ((s - 0.25) / per)
        const o = s / 2 + 0.06
        const [x, z, r] = [
          [a, o, 0],
          [a, -o, 0],
          [o, a, Math.PI / 2],
          [-o, a, Math.PI / 2],
        ][side]
        m.makeRotationY(r).setPosition(x, 0.03, z)
        ref.current.setMatrixAt(i++, m)
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [per, s])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, per * 4]}>
      <boxGeometry args={[0.06, 0.04, 0.14]} />
      <meshStandardMaterial color="#9aa3ae" metalness={0.85} roughness={0.3} />
    </instancedMesh>
  )
}

function MilestoneChip({ m, lang }) {
  const index = useMemo(() => stopIndexOf(m.id), [m.id])
  const active = useActive(index)
  const s = m.now ? 2.4 : 1.6
  const h = 0.24
  const group = useRef()
  const glow = useRef()
  const label = useRef()
  const chip = t(m.chip, lang)
  const year = typeof m.years === 'string' ? m.years : m.years.en.slice(0, 4)
  const tex = useCanvasTexture(
    512,
    512,
    (ctx, w, hh, f) => {
      ctx.clearRect(0, 0, w, hh)
      ctx.fillStyle = '#fff'
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.font = `150px ${f.crt}`
      ctx.fillText(chip, 48, 190)
      ctx.font = `86px ${f.crt}`
      ctx.fillText(year, 48, 330)
      ctx.font = `34px ${f.mono}`
      ctx.globalAlpha = 0.55
      ctx.fillText(`SU-${year.slice(2)}${m.id.slice(2, 5).toUpperCase()}  ●`, 48, 440)
      ctx.globalAlpha = 1
      ctx.beginPath()
      ctx.arc(w - 70, 70, 18, 0, Math.PI * 2)
      ctx.fill()
    },
    [chip, year]
  )

  useFrame(({ clock }, dt) => {
    const a = active(dt)
    const beat = m.now ? 0.5 + 0.5 * Math.sin(clock.elapsedTime * 3) : 0
    group.current.position.y = m.pos[1] + a * 0.12
    glow.current.material.opacity = Math.min(1, a * 0.9 + beat * (m.now ? 0.5 : 0))
    label.current.material.color.lerpColors(C.dark, C.accent, Math.max(a, m.now ? 0.35 + beat * 0.3 : 0))
  })

  const top = m.now ? h + 0.07 : h + 0.002
  return (
    <group ref={group} position={m.pos}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[s, h, s]} />
        <meshStandardMaterial color={palette.chip} roughness={0.5} metalness={0.25} />
      </mesh>
      <group position={[0, h / 2, 0]}>
        <Edges size={[s + 0.02, h + 0.02, s + 0.02]} glowRef={glow} />
      </group>
      <Pins s={s} />
      {m.now && (
        <mesh position={[0, h + 0.035, 0]}>
          <boxGeometry args={[s * 0.72, 0.07, s * 0.72]} />
          <meshStandardMaterial color="#aeb5bf" metalness={0.8} roughness={0.35} />
        </mesh>
      )}
      <mesh ref={label} position={[0, top, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={!!tex}>
        <planeGeometry args={[s * 0.68, s * 0.68]} />
        <meshBasicMaterial map={tex} transparent color={C.dark} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ─── Proje kartı ─────────────────────────────────────────────────
function ProjectCard({ p }) {
  const index = useMemo(() => stopIndexOf(p.id), [p.id])
  const active = useActive(index)
  const card = useRef()
  const glow = useRef()
  const label = useRef()
  const W = 2.5
  const H = 1.45
  const tex = useCanvasTexture(
    1024,
    256,
    (ctx, w, h, f) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'
      ctx.textBaseline = 'middle'
      ctx.font = `120px ${f.crt}`
      ctx.fillText(p.title.toUpperCase(), 24, 100)
      ctx.font = `40px ${f.mono}`
      ctx.globalAlpha = 0.6
      ctx.fillText(p.tech.slice(0, 3).join(' · '), 28, 205)
    },
    [p.title]
  )
  const chips = useMemo(
    () => [
      [-0.75, -0.05, 0.42, 0.42],
      [-0.15, -0.12, 0.3, 0.3],
      [0.55, -0.08, 0.6, 0.36],
    ],
    []
  )

  useFrame((_, dt) => {
    const a = active(dt)
    card.current.position.y = 0.2 + H / 2 + a * 0.28
    glow.current.material.opacity = a * 0.9
    label.current.material.color.lerpColors(C.muted, C.accent, a)
  })

  return (
    <group position={p.pos} rotation={[0, -p.side * 0.38, 0]}>
      {/* Yuva */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[W + 0.4, 0.2, 0.22]} />
        <meshStandardMaterial color="#0b1016" roughness={0.6} />
      </mesh>
      <group ref={card}>
        <mesh>
          <boxGeometry args={[W, H, 0.05]} />
          <meshStandardMaterial color={BOARD} roughness={0.7} metalness={0.1} />
        </mesh>
        <Edges size={[W + 0.02, H + 0.02, 0.07]} glowRef={glow} />
        {/* Altın temas dişleri */}
        <mesh position={[0, -H / 2 + 0.06, 0.028]}>
          <boxGeometry args={[W * 0.8, 0.12, 0.006]} />
          <meshStandardMaterial color="#c9963f" metalness={0.9} roughness={0.3} />
        </mesh>
        {chips.map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.045]}>
            <boxGeometry args={[w, h, 0.04]} />
            <meshStandardMaterial color={palette.chip} roughness={0.5} metalness={0.25} />
          </mesh>
        ))}
        <mesh ref={label} position={[0, H / 2 - 0.3, 0.03]} visible={!!tex}>
          <planeGeometry args={[W * 0.92, W * 0.92 * 0.25]} />
          <meshBasicMaterial map={tex} transparent color={C.muted} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

// ─── RAM modülü ──────────────────────────────────────────────────
function RamStick({ stick, lang, index }) {
  const skillsStop = useMemo(() => stopIndexOf('skills'), [])
  const active = useActive(skillsStop)
  const chipRefs = useRef([])
  const label = useRef()
  const W = 3.0
  const H = 1.0
  const n = stick.items.length
  const name = t(stick.category, lang)
  const tex = useCanvasTexture(
    1024,
    128,
    (ctx, w, h, f) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'
      ctx.textBaseline = 'middle'
      ctx.font = `84px ${f.crt}`
      ctx.fillText(name.toUpperCase(), 20, 66)
      ctx.font = `36px ${f.mono}`
      ctx.textAlign = 'right'
      ctx.globalAlpha = 0.6
      ctx.fillText(`${n}×`, w - 20, 66)
    },
    [name, n]
  )

  useFrame(({ clock }, dt) => {
    const a = active(dt)
    chipRefs.current.forEach((c, i) => {
      if (!c) return
      const wave = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 3.2 - i * 0.6 - index)
      c.material.emissiveIntensity = a * (0.25 + wave * 0.9)
    })
    label.current.material.color.lerpColors(C.muted, C.accent, a)
  })

  const chipW = Math.min(0.3, (W - 0.3) / n - 0.05)
  return (
    <group position={stick.pos}>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[W + 0.3, 0.2, 0.22]} />
        <meshStandardMaterial color="#0b1016" roughness={0.6} />
      </mesh>
      <group position={[0, 0.2 + H / 2, 0]}>
        <mesh>
          <boxGeometry args={[W, H, 0.04]} />
          <meshStandardMaterial color={BOARD} roughness={0.7} />
        </mesh>
        <mesh position={[0, -H / 2 + 0.05, 0.022]}>
          <boxGeometry args={[W * 0.9, 0.1, 0.005]} />
          <meshStandardMaterial color="#c9963f" metalness={0.9} roughness={0.3} />
        </mesh>
        {stick.items.map((item, i) => (
          <mesh key={item} ref={el => (chipRefs.current[i] = el)} position={[(i - (n - 1) / 2) * (chipW + 0.05), -0.08, 0.04]}>
            <boxGeometry args={[chipW, 0.42, 0.04]} />
            <meshStandardMaterial color={palette.chip} emissive={palette.accent} emissiveIntensity={0} roughness={0.5} />
          </mesh>
        ))}
        <mesh ref={label} position={[0, H / 2 - 0.16, 0.025]} visible={!!tex}>
          <planeGeometry args={[W * 0.9, W * 0.9 * 0.125]} />
          <meshBasicMaterial map={tex} transparent color={C.muted} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

export default function Parts({ lang }) {
  return (
    <group>
      {layout.milestones.map(m => (
        <MilestoneChip key={m.id} m={m} lang={lang} />
      ))}
      {layout.projects.map(p => (
        <ProjectCard key={p.id} p={p} />
      ))}
      {layout.ramSticks.map((s, i) => (
        <RamStick key={s.category.en} stick={s} lang={lang} index={i} />
      ))}
    </group>
  )
}
