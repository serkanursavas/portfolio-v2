'use client'

// Masadaki eski bilgisayar (siyah ekran, yeşil fosfor). Hepsi koddan üretilmiş basit şekiller; model dosyası yok.

import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { desk, layout } from '../layout'
import { content, palette, t } from '../content'
import { scrollStore } from '../scrollStore'
import { GLYPHS, fontFamily, fx, rng } from './shared'
import Room from './Room'
import WallRain from './WallRain'
import { mugTexture } from './mugEmblem'

// ─── CRT ekranı ──────────────────────────────────────────────────
const crtVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const crtFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uPower;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - 0.5;
    vec2 uv = 0.5 + c * (1.0 + dot(c, c) * 0.14);
    vec3 col = vec3(0.0);
    if (uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0) col = texture2D(uMap, uv).rgb;
    float scan = 0.8 + 0.2 * sin(uv.y * 480.0 * 3.14159);
    float vig = smoothstep(0.78, 0.2, length(c));
    float flick = 0.975 + 0.025 * sin(uTime * 57.0);
    // Açılışta tüp ortadan dikey olarak açılır
    float open = smoothstep(0.0, 0.5, uPower);
    float band = step(abs(c.y), 0.5 * open + 0.004);
    col *= scan * mix(0.5, 1.0, vig) * flick * band * (0.4 + 0.6 * uPower);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

function bulgedPlane(w, h) {
  const g = new THREE.PlaneGeometry(w, h, 24, 18)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2)
    const y = p.getY(i) / (h / 2)
    p.setZ(i, 0.05 * (1 - x * x * 0.6) * (1 - y * y * 0.6))
  }
  g.computeVertexNormals()
  return g
}

function CrtScreen({ lang }) {
  const { canvas, ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 480
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return { canvas, ctx: canvas.getContext('2d'), texture }
  }, [])
  const geometry = useMemo(() => bulgedPlane(desk.screen.size[0], desk.screen.size[1]), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: crtVertex,
        fragmentShader: crtFragment,
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0 },
          uPower: { value: 0 },
        },
      }),
    [texture]
  )
  useEffect(
    () => () => {
      texture.dispose()
      geometry.dispose()
      material.dispose()
    },
    [texture, geometry, material]
  )

  const state = useRef({ acc: 1, mode: null, since: 0, rain: null })
  const font = useRef(null)
  useEffect(() => {
    const crt = fontFamily('--font-crt')
    document.fonts
      ?.load(`40px ${crt}`)
      .catch(() => {})
      .finally(() => (font.current = crt))
  }, [])

  useFrame(({ clock }, dt) => {
    material.uniforms.uTime.value = clock.elapsedTime
    material.uniforms.uPower.value = fx.intro
    const s = state.current
    const stop = layout.stops[scrollStore.target]
    const mode = stop?.crt ?? 'boot'
    if (mode !== s.mode) {
      s.mode = mode
      s.since = clock.elapsedTime
      s.acc = 1
    }
    s.acc += dt
    if (s.acc < 0.07 || !font.current) return
    s.acc = 0
    drawScreen(ctx, canvas, s, clock.elapsedTime, font.current, lang, scrollStore.reduced)
    texture.needsUpdate = true
  })

  const [x, y, z] = desk.screen.center
  return <mesh geometry={geometry} material={material} position={[x, y, z]} />
}

const GREEN = palette.accent
const GREEN_DIM = 'rgba(60,242,123,0.45)'
const GREEN_FAINT = 'rgba(60,242,123,0.11)'
const CYAN = palette.accent2

function drawScreen(ctx, canvas, s, time, crt, lang, reduced) {
  const W = canvas.width
  const H = canvas.height
  const age = time - s.since
  const blink = reduced || Math.floor(time * 2) % 2 === 0
  ctx.fillStyle = palette.phosphorBg
  ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'top'

  // Arka planda soluk kod yağmuru
  if (!s.rain) {
    const r = rng(7)
    s.rain = Array.from({ length: 22 }, () => ({ x: r() * W, y: r() * H, v: 30 + r() * 70 }))
  }
  ctx.font = `20px ${crt}`
  ctx.fillStyle = GREEN_FAINT
  // Soluk kod yağmuru yalnızca giriş ekranında; yakın çekimde dikkat dağıtmasın
  if (s.mode === 'hero') s.rain.forEach(d => {
    if (!reduced) d.y = (d.y + d.v * 0.07) % (H + 80)
    for (let k = 0; k < 6; k++) ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], d.x, d.y - k * 20)
  })

  const line = (txt, x, y, size, color) => {
    ctx.font = `${size}px ${crt}`
    ctx.fillStyle = color
    ctx.fillText(txt, x, y)
    return ctx.measureText(txt).width
  }

  if (s.mode === 'hero') {
    line('SERKAN-OS 3.0', 36, 30, 26, GREEN_DIM)
    line(`© ${new Date().getFullYear()}`, W - 110, 30, 26, GREEN_DIM)
    line('SERKAN', 36, 150, 96, GREEN)
    const w = line('URSAVAŞ', 36, 236, 96, GREEN)
    const role = `> ${t(content.hero.role, lang).toUpperCase()}`
    const rw = line(role, 36, 360, 34, CYAN)
    if (blink) ctx.fillRect(36 + rw + 8, 362, 18, 30)
    void w
  } else if (s.mode === 'boot') {
    const lines = [
      'SERKAN-OS BIOS 3.0',
      'CPU ............... OK',
      'MEMORY TEST ... 65536K OK',
      lang === 'tr' ? 'SERKAN-OS YÜKLENİYOR' : 'LOADING SERKAN-OS',
    ]
    const shown = reduced ? lines.length : Math.min(lines.length, Math.floor(age / 0.18) + 1)
    lines.slice(0, shown).forEach((l, i) => line(l, 36, 40 + i * 44, 32, i === 0 ? GREEN_DIM : GREEN))
    const p = reduced ? 1 : Math.min(1, Math.max(0, (age - 0.6) / 1.2))
    // İnce ilerleme çizgisi: büyük düz yeşil alan ekranı boyamasın
    ctx.strokeStyle = GREEN_DIM
    ctx.lineWidth = 2
    ctx.strokeRect(36, 256, W - 72, 14)
    ctx.fillStyle = GREEN
    ctx.fillRect(40, 260, (W - 80) * p, 6)
    line(`> LOGIN serkan${blink ? '_' : ''}`, 36, 320, 40, GREEN)
  } else {
    line(lang === 'tr' ? '> İLETİŞİM' : '> CONTACT', 36, 60, 56, GREEN)
    line(lang === 'tr' ? 'YENİ PROJELERE AÇIK' : 'OPEN TO NEW PROJECTS', 36, 150, 32, GREEN_DIM)
    line('GITHUB    /serkanursavas', 36, 230, 34, CYAN)
    line('LINKEDIN  /in/serkanursavas', 36, 278, 34, CYAN)
    const w = line('> _', 36, 370, 40, GREEN)
    if (blink) ctx.fillRect(36 + w - 14, 374, 18, 32)
  }
}

// ─── Monitör gövdesi ─────────────────────────────────────────────
function Monitor({ lang }) {
  const [mx, my, mz] = desk.monitor
  const led = useRef()
  useFrame(() => {
    if (led.current) led.current.material.color.set(fx.intro > 0.05 ? palette.accent : '#12301c')
  })
  return (
    <group>
      <group position={[mx, my, mz]}>
        <RoundedBox args={[1.9, 1.55, 0.28]} radius={0.06} smoothness={3}>
          <meshStandardMaterial color={palette.plastic} roughness={0.78} />
        </RoundedBox>
        {/* Arka tüp gövdesi (kesik piramit) */}
        <mesh position={[0, 0.02, -0.64]} rotation={[-Math.PI / 2, Math.PI / 4, 0]}>
          <cylinderGeometry args={[0.6, 0.95, 1.0, 4, 1]} />
          <meshStandardMaterial color={palette.plasticDark} roughness={0.85} flatShading />
        </mesh>
        {/* Ayak */}
        <mesh position={[0, -0.82, -0.15]}>
          <boxGeometry args={[0.8, 0.1, 0.7]} />
          <meshStandardMaterial color={palette.plasticDark} roughness={0.85} />
        </mesh>
        {/* Ekran çukuru */}
        <mesh position={[0, 0.04, 0.141]}>
          <planeGeometry args={[1.6, 1.24]} />
          <meshStandardMaterial color="#0b0f14" roughness={0.6} />
        </mesh>
        {/* Güç ışığı ve düğmeler */}
        <mesh ref={led} position={[0.78, -0.68, 0.142]}>
          <boxGeometry args={[0.05, 0.025, 0.01]} />
          <meshBasicMaterial color={palette.accent} toneMapped={false} />
        </mesh>
        {[0.55, 0.64].map(x => (
          <mesh key={x} position={[x, -0.68, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 12]} />
            <meshStandardMaterial color={palette.plasticDark} roughness={0.6} />
          </mesh>
        ))}
      </group>
      <CrtScreen lang={lang} />
    </group>
  )
}

// ─── Klavye ──────────────────────────────────────────────────────
function Keyboard() {
  const keys = useRef()
  const rows = [14, 14, 13, 12]
  const count = rows.reduce((a, b) => a + b, 0)
  useEffect(() => {
    const m = new THREE.Matrix4()
    let i = 0
    rows.forEach((n, r) => {
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * 0.115 + r * 0.02
        m.makeTranslation(x, 0.05, -0.2 + r * 0.115)
        keys.current.setMatrixAt(i++, m)
      }
    })
    keys.current.instanceMatrix.needsUpdate = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <group position={desk.keyboard} rotation={[0.07, 0, 0]}>
      <RoundedBox args={[1.75, 0.07, 0.62]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color={palette.plasticDark} roughness={0.85} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.095, 0.045, 0.095]} />
        <meshStandardMaterial color={palette.plastic} roughness={0.7} />
      </instancedMesh>
      <mesh position={[0.02, 0.05, 0.26]}>
        <boxGeometry args={[0.62, 0.045, 0.095]} />
        <meshStandardMaterial color={palette.plastic} roughness={0.7} />
      </mesh>
    </group>
  )
}

// ─── Kasa ────────────────────────────────────────────────────────
function Tower() {
  const hdd = useRef()
  useFrame(({ clock }) => {
    if (!hdd.current) return
    const on = fx.intro > 0.2 && Math.sin(clock.elapsedTime * 9) * Math.sin(clock.elapsedTime * 2.3) > 0.2
    hdd.current.visible = on
  })
  const [x, y, z] = desk.tower
  const front = z + 0.66
  return (
    <group position={[x, y, z]}>
      <RoundedBox args={[0.62, 1.15, 1.3]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color={palette.plastic} roughness={0.8} />
      </RoundedBox>
      {[0.36, 0.2].map(dy => (
        <mesh key={dy} position={[0, dy, front - z]}>
          <boxGeometry args={[0.5, 0.11, 0.012]} />
          <meshStandardMaterial color={palette.plasticDark} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.04, front - z]}>
        <boxGeometry args={[0.3, 0.025, 0.012]} />
        <meshStandardMaterial color="#14181e" roughness={0.6} />
      </mesh>
      <mesh ref={hdd} position={[0.2, -0.38, front - z + 0.002]}>
        <boxGeometry args={[0.04, 0.02, 0.01]} />
        <meshBasicMaterial color={palette.accent} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ─── Lamba ───────────────────────────────────────────────────────
// Taban → dirsek → başlık birbirine bağlı kollar; başlık ışığın düştüğü noktaya bakar.
const LAMP_ELBOW = [1.85, 0.45, -0.6]
const LAMP_HEAD = [1.3, 0.62, 0.0]
const LAMP_TARGET = [0.35, -0.75, 0.75] // klavyenin sağı ve kupa

const lampMetal = { color: '#1d2531', roughness: 0.5, metalness: 0.4 }

// İki nokta arasına uzanan silindir
function Segment({ from, to, radius }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])
  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 10]} />
      <meshStandardMaterial {...lampMetal} />
    </mesh>
  )
}

function Lamp() {
  const spot = useRef()
  const [x, y, z] = desk.lamp
  const base = useMemo(() => [x, y + 0.04, z], [x, y, z])
  const { target, shadeQuat, shadePos, bulbPos, lightPos } = useMemo(() => {
    const head = new THREE.Vector3(...LAMP_HEAD)
    const dir = new THREE.Vector3(...LAMP_TARGET).sub(head).normalize()
    const target = new THREE.Object3D()
    target.position.set(...LAMP_TARGET)
    return {
      target,
      // Şapkanın geniş ağzı (−Y) hedefe dönük
      shadeQuat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir),
      shadePos: head.clone().addScaledVector(dir, 0.08),
      bulbPos: head.clone().addScaledVector(dir, 0.15),
      lightPos: head.clone().addScaledVector(dir, 0.12),
    }
  }, [])
  useEffect(() => {
    if (spot.current) spot.current.target = target
  }, [target])
  useFrame(() => {
    if (spot.current) spot.current.intensity = 7 * Math.min(1, fx.intro * 1.5)
  })
  return (
    <group>
      <primitive object={target} />
      <mesh position={[x, y + 0.02, z]}>
        <cylinderGeometry args={[0.17, 0.19, 0.04, 24]} />
        <meshStandardMaterial {...lampMetal} />
      </mesh>
      <Segment from={base} to={LAMP_ELBOW} radius={0.018} />
      <Segment from={LAMP_ELBOW} to={LAMP_HEAD} radius={0.016} />
      {[LAMP_ELBOW, LAMP_HEAD].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshStandardMaterial {...lampMetal} />
        </mesh>
      ))}
      <mesh position={shadePos} quaternion={shadeQuat}>
        <cylinderGeometry args={[0.06, 0.22, 0.26, 24, 1, true]} />
        <meshStandardMaterial {...lampMetal} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={bulbPos}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color="#fff2de" toneMapped={false} />
      </mesh>
      <spotLight ref={spot} position={lightPos} angle={0.6} penumbra={0.8} distance={6} decay={1.6} color="#ffeedd" intensity={0} />
    </group>
  )
}

// Beyaz kupa: üzerinde kırmızı-siyah Tracer 7 tarzı motor silueti
function Mug() {
  const [x, y, z] = desk.mug
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let t
    const family = fontFamily('--font-geist-mono')
    let dead = false
    ;(document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (dead) return
      t = mugTexture(family)
      setTex(t)
    })
    return () => {
      dead = true
      t?.dispose()
    }
  }, [])
  return (
    <group position={[x, y, z]} rotation={[0, desk.mugRotation, 0]}>
      <mesh>
        <cylinderGeometry args={[0.1, 0.09, 0.22, 32]} />
        <meshStandardMaterial key={tex ? 'tex' : 'plain'} color={tex ? '#ffffff' : '#f3f1ec'} map={tex} roughness={0.35} />
      </mesh>
      <mesh position={[0.11, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.055, 0.015, 8, 20]} />
        <meshStandardMaterial color="#f3f1ec" roughness={0.35} />
      </mesh>
    </group>
  )
}

export default function Desk({ lang }) {
  const glow = useRef()
  useFrame(() => {
    if (glow.current) glow.current.intensity = 0.9 * fx.intro
  })
  return (
    <group>
      <Room />
      <WallRain />
      <Monitor lang={lang} />
      <Keyboard />
      <Tower />
      <Lamp />
      <Mug />
      {/* Ekranın masaya düşen yeşil ışığı */}
      <pointLight ref={glow} position={[0, 0.1, 0.7]} color={palette.accent} intensity={0} distance={3.2} decay={2} />
    </group>
  )
}
