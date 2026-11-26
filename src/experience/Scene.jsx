'use client'

import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Billboard, Line, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import { layout } from './layout'
import { palette } from './content'
import { scrollStore, easeInOutQuint } from './scrollStore'

const v3 = a => new THREE.Vector3(a[0], a[1], a[2])
const damp = THREE.MathUtils.damp
const clamp01 = x => Math.min(1, Math.max(0, x))
const stopIndexOf = id => layout.stops.findIndex(s => s.id === id)
const C = {
  ink: new THREE.Color(palette.ink),
  signal: new THREE.Color(palette.signal),
  muted: new THREE.Color(palette.muted),
}

// Sahne genelinde paylaşılan efekt durumu (kamera yazar, nesneler okur).
const fx = {
  intro: 0, // 0→1 açılış
  warp: 0, // ışınlanma şiddeti 0..1
  rippleStart: -100,
  rippleOrigin: new THREE.Vector3(),
}

// ─── Nokta ızgarası ───────────────────────────────────────────────
const latticeVertex = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uWarp;
  uniform float uScale;
  uniform float uRippleT;
  uniform vec3 uRippleOrigin;
  attribute float aRand;
  varying float vAlpha;
  varying float vHot;

  void main() {
    vec3 p = position;

    // Varış dalgası: hedef düğümden dışa yayılan halka
    float d = distance(p, uRippleOrigin);
    float r = uRippleT * 30.0;
    float ring = exp(-pow((d - r) * 0.55, 2.0)) * (1.0 - smoothstep(0.0, 1.0, uRippleT));
    p.y += ring * 0.45;

    // Izgarada akan ince sinyal bantları
    float band = smoothstep(0.975, 1.0, sin(p.z * 0.09 + p.x * 0.02 - uTime * 0.9 + aRand * 0.5) * 0.5 + 0.5);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = max(0.001, -mv.z);
    float fade = 1.0 - smoothstep(16.0, 72.0, dist);
    float nearFade = smoothstep(0.6, 2.5, dist);

    vHot = clamp(ring + band * 0.7, 0.0, 1.0);
    vAlpha = (0.22 + aRand * 0.22 + vHot + uWarp * 0.45) * fade * nearFade * uIntro;
    gl_PointSize = (1.5 + vHot * 2.2) * (1.0 + uWarp * 0.9) * uScale / dist;
    gl_Position = projectionMatrix * mv;
  }
`

const latticeFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying float vAlpha;
  varying float vHot;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.12, d) * vAlpha;
    gl_FragColor = vec4(mix(uColor, uHot, vHot), a);
    #include <colorspace_fragment>
  }
`

function Lattice() {
  const { gl } = useThree()
  const { geometry, material } = useMemo(() => {
    const { x, y, z, step } = layout.latticeBounds
    const pts = []
    const rnd = []
    for (let i = x[0]; i <= x[1]; i += step)
      for (let j = y[0]; j <= y[1]; j += step)
        for (let k = z[0]; k <= z[1]; k += step) {
          pts.push(i, j, k)
          rnd.push(Math.random())
        }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    g.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: latticeVertex,
      fragmentShader: latticeFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntro: { value: 0 },
        uWarp: { value: 0 },
        uScale: { value: 14 },
        uRippleT: { value: 1 },
        uRippleOrigin: { value: new THREE.Vector3() },
        uColor: { value: new THREE.Color('#6B747F') },
        uHot: { value: new THREE.Color(palette.signal) },
      },
    })
    return { geometry: g, material: m }
  }, [])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material]
  )

  useFrame(({ clock }) => {
    const u = material.uniforms
    u.uTime.value = clock.elapsedTime
    u.uIntro.value = fx.intro
    u.uWarp.value = fx.warp
    u.uScale.value = 14 * gl.getPixelRatio()
    u.uRippleT.value = clamp01((clock.elapsedTime - fx.rippleStart) / 1.8)
    u.uRippleOrigin.value.copy(fx.rippleOrigin)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}

// ─── Sinyal hattı ────────────────────────────────────────────────
function Signal() {
  const flow = useRef()
  const { main, branches, converge } = useMemo(() => {
    const curve = pts => new THREE.CatmullRomCurve3(pts.map(v3), false, 'centripetal')
    return {
      main: curve(layout.signalPath).getPoints(800),
      branches: layout.branches.map(b => curve(b).getPoints(160)),
      converge: layout.skillClusters.map(c => [v3(c.center), v3(layout.contactPoint)]),
    }
  }, [])

  useFrame((_, dt) => {
    if (flow.current) flow.current.material.dashOffset -= dt * (1.2 + fx.warp * 10)
  })

  return (
    <group>
      <Line points={main} color={palette.signal} lineWidth={1} transparent opacity={0.28} />
      <Line ref={flow} points={main} color={palette.signal} lineWidth={2} dashed dashSize={0.5} gapSize={3.5} toneMapped={false} />
      {branches.map((pts, i) => (
        <Line key={i} points={pts} color={palette.signal} lineWidth={1} transparent opacity={0.35} dashed dashSize={0.25} gapSize={0.35} />
      ))}
      {converge.map((pts, i) => (
        <Line key={`c${i}`} points={pts} color={palette.signal} lineWidth={1} transparent opacity={0.25} />
      ))}
    </group>
  )
}

// ─── Yolculuk düğümleri ──────────────────────────────────────────
const SQUARE = [
  [-0.5, -0.5, 0],
  [0.5, -0.5, 0],
  [0.5, 0.5, 0],
  [-0.5, 0.5, 0],
  [-0.5, -0.5, 0],
]

// Düğümün arkasındaki büyük yıl rakamı — dekoratif; asıl yıl panelde HTML olarak var.
const YearPlate = forwardRef(function YearPlate({ year }, ref) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    let tex
    let cancelled = false
    const draw = async () => {
      await document.fonts?.ready
      if (cancelled) return
      const root = document.querySelector('.exp-root')
      const family = (root && getComputedStyle(root).getPropertyValue('--font-geist-mono').trim()) || 'monospace'
      const c = document.createElement('canvas')
      c.width = 1024
      c.height = 384
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.font = `500 300px ${family}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(year, c.width / 2, c.height / 2 + 10)
      tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 4
      setTexture(tex)
    }
    draw()
    return () => {
      cancelled = true
      tex?.dispose()
    }
  }, [year])

  return (
    <mesh ref={ref} position={[0, 1.1, -3]} visible={!!texture}>
      <planeGeometry args={[6, 2.25]} />
      <meshBasicMaterial map={texture} color={palette.ink} transparent opacity={0} depthWrite={false} />
    </mesh>
  )
})

function Milestone({ m }) {
  const index = useMemo(() => stopIndexOf(m.id), [m.id])
  const core = useRef()
  const frame = useRef()
  const pulse = useRef()
  const label = useRef()
  const k = useRef(0)
  const year = useMemo(() => {
    const raw = typeof m.years === 'string' ? m.years : m.years.en
    return raw.match(/\d{4}/)?.[0] ?? ''
  }, [m.years])

  useFrame(({ clock, camera, size }, dt) => {
    k.current = damp(k.current, scrollStore.target === index ? 1 : 0, 6, dt)
    const a = k.current
    const beat = m.now ? Math.sin(clock.elapsedTime * 3) * 0.12 : 0
    core.current.scale.setScalar(1 + a * 0.35 + beat)
    frame.current.rotation.z += dt * (0.25 + a * 1.2)
    frame.current.scale.setScalar(1 + a * 0.25)
    if (pulse.current) {
      const f = (clock.elapsedTime % 1.8) / 1.8
      pulse.current.scale.setScalar(1 + f * 3)
      pulse.current.material.opacity = (1 - f) * 0.4
    }
    if (label.current) {
      const dist = camera.position.distanceTo(core.current.getWorldPosition(tmpV))
      // Dikey ekranda düğüm yukarı kayar; rakam üst çubuğa binmesin diye gizlenir.
      const portrait = size.width / size.height < 0.8
      label.current.material.opacity = portrait ? 0 : (0.05 + a * 0.11) * clamp01(1 - (dist - 8) / 24)
    }
  })

  const color = m.now ? palette.signal : palette.ink
  return (
    <group position={m.pos}>
      <mesh ref={core}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <group ref={frame}>
        {m.kind === 'education' ? (
          <mesh>
            <torusGeometry args={[0.6, 0.012, 8, 64]} />
            <meshBasicMaterial color={color} transparent opacity={0.8} />
          </mesh>
        ) : (
          <Line points={SQUARE.map(p => p.map(c => c * 1.1))} color={color} lineWidth={1.2} transparent opacity={0.8} />
        )}
      </group>
      {m.now && (
        <mesh ref={pulse}>
          <ringGeometry args={[0.55, 0.6, 64]} />
          <meshBasicMaterial color={palette.signal} transparent opacity={0.6} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      {year && <YearPlate ref={label} year={year} />}
    </group>
  )
}
const tmpV = new THREE.Vector3()

// ─── Proje modülleri ─────────────────────────────────────────────
function ProjectModule({ p }) {
  const index = useMemo(() => stopIndexOf(p.id), [p.id])
  const group = useRef()
  const edges = useRef()
  const inner = useRef()
  const k = useRef(0)
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 2.4, 2.4)), [])
  useEffect(() => () => edgeGeo.dispose(), [edgeGeo])

  useFrame((_, dt) => {
    k.current = damp(k.current, scrollStore.target === index ? 1 : 0, 5, dt)
    const a = k.current
    group.current.rotation.y += dt * (0.15 + a * 0.6)
    group.current.rotation.x = Math.sin(group.current.rotation.y * 0.5) * 0.15
    edges.current.material.color.lerpColors(C.muted, C.ink, 0.4 + a * 0.6)
    inner.current.rotation.x -= dt * (0.4 + a * 1.5)
    inner.current.scale.setScalar(0.6 + a * 0.6)
  })

  return (
    <group ref={group} position={p.pos}>
      <lineSegments ref={edges} geometry={edgeGeo}>
        <lineBasicMaterial color={palette.muted} />
      </lineSegments>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshBasicMaterial color={palette.signal} wireframe toneMapped={false} />
      </mesh>
    </group>
  )
}

// ─── Yetenek kümeleri ────────────────────────────────────────────
function SkillCluster({ cluster, index }) {
  const skillsStop = useMemo(() => stopIndexOf('skills'), [])
  const group = useRef()
  const nodes = useRef()
  const k = useRef(0)
  const positions = useMemo(() => {
    const n = cluster.items.length
    return cluster.items.map((_, i) => {
      const y = 1 - (i / Math.max(1, n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const phi = i * Math.PI * (3 - Math.sqrt(5)) + index
      return new THREE.Vector3(Math.cos(phi) * r * 1.6, y * 1.6, Math.sin(phi) * r * 1.6)
    })
  }, [cluster.items, index])
  const spokes = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const arr = []
    positions.forEach(p => arr.push(0, 0, 0, p.x, p.y, p.z))
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
    return g
  }, [positions])
  useEffect(() => () => spokes.dispose(), [spokes])

  useEffect(() => {
    const m = new THREE.Matrix4()
    positions.forEach((p, i) => nodes.current.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)))
    nodes.current.instanceMatrix.needsUpdate = true
  }, [positions])

  useFrame((_, dt) => {
    k.current = damp(k.current, scrollStore.target === skillsStop ? 1 : 0, 4, dt)
    group.current.rotation.y += dt * (0.12 + k.current * 0.35) * (index % 2 ? -1 : 1)
  })

  return (
    <group ref={group} position={cluster.center}>
      <instancedMesh ref={nodes} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshBasicMaterial color={palette.ink} />
      </instancedMesh>
      <lineSegments geometry={spokes}>
        <lineBasicMaterial color={palette.signal} transparent opacity={0.25} />
      </lineSegments>
      <mesh>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color={palette.signal} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ─── Başlangıç ve iletişim fenerleri ─────────────────────────────
function Beacon({ position, size = 1 }) {
  const rings = useRef([])
  useFrame(({ clock }) => {
    rings.current.forEach((r, i) => {
      if (!r) return
      const f = ((clock.elapsedTime + i * 0.9) % 2.7) / 2.7
      r.scale.setScalar(1 + f * 2.2)
      r.material.opacity = (1 - f) * 0.35
    })
  })
  return (
    <group position={position} scale={size}>
      <mesh>
        <sphereGeometry args={[0.32, 32, 32]} />
        <meshBasicMaterial color={palette.signal} toneMapped={false} />
      </mesh>
      <Billboard>
        {[0, 1, 2].map(i => (
          <mesh key={i} ref={el => (rings.current[i] = el)}>
            <ringGeometry args={[0.4, 0.43, 64]} />
            <meshBasicMaterial color={palette.signal} transparent opacity={0.5} toneMapped={false} />
          </mesh>
        ))}
      </Billboard>
    </group>
  )
}

// ─── Kara kedi: motosiklet ───────────────────────────────────────
// Yan profil, XY düzleminde; ileri yön +x. Tamamen çizgilerden.
const BIKE_FRAME = [
  // salıncak, şase, depo, sele
  [-0.55, 0.32], [0.0, 0.42],
  [0.0, 0.42], [-0.2, 0.68],
  [-0.2, 0.68], [0.3, 0.8],
  [0.3, 0.8], [0.45, 0.82],
  [0.45, 0.82], [0.6, 0.32],
  [0.0, 0.42], [0.3, 0.8],
  [-0.5, 0.72], [-0.05, 0.74],
  [-0.05, 0.74], [0.32, 0.86],
  // motor bloğu
  [-0.12, 0.28], [0.24, 0.28],
  [0.24, 0.28], [0.24, 0.55],
  [0.24, 0.55], [-0.12, 0.55],
  [-0.12, 0.55], [-0.12, 0.28],
  // gidon ve ön cam
  [0.45, 0.82], [0.38, 1.02],
  [0.38, 1.02], [0.28, 1.04],
  [0.48, 0.9], [0.58, 1.12],
  // arka çanta
  [-0.72, 0.72], [-0.44, 0.72],
  [-0.44, 0.72], [-0.44, 0.92],
  [-0.44, 0.92], [-0.72, 0.92],
  [-0.72, 0.92], [-0.72, 0.72],
].map(([x, y]) => [x, y, 0])

const WHEEL = Array.from({ length: 41 }, (_, i) => {
  const a = (i / 40) * Math.PI * 2
  return [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0]
})
const SPOKES = [0, 1, 2].flatMap(i => {
  const a = (i / 3) * Math.PI
  return [
    [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0],
    [-Math.cos(a) * 0.3, -Math.sin(a) * 0.3, 0],
  ]
})

function Wheel({ position, spin }) {
  return (
    <group position={position} ref={spin}>
      <Line points={WHEEL} color={palette.muted} lineWidth={1.2} />
      <Line points={SPOKES} segments color={palette.muted} lineWidth={1} />
    </group>
  )
}

const camTmp = { fwd: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() }

function MotorcycleCameo({ c }) {
  const ref = useRef()
  const rear = useRef()
  const front = useRef()
  const state = useRef({ prev: null, t0: -100, dir: 1 })
  const { camera } = useThree()
  const DURATION = 1.4

  useFrame(({ clock }, dt) => {
    const g = ref.current
    const s = state.current
    const cam = scrollStore.cam
    const edge = c.afterStop + 0.5
    if (s.prev !== null && !scrollStore.reduced) {
      if (s.prev < edge && cam >= edge) {
        s.t0 = clock.elapsedTime
        s.dir = 1
      } else if (s.prev > edge && cam <= edge) {
        s.t0 = clock.elapsedTime
        s.dir = -1
      }
    }
    s.prev = cam

    const p = (clock.elapsedTime - s.t0) / DURATION
    g.visible = p >= 0 && p <= 1
    if (!g.visible) return

    const depth = 6
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth
    const halfW = halfH * camera.aspect
    camera.getWorldDirection(camTmp.fwd)
    camTmp.right.crossVectors(camTmp.fwd, camera.up).normalize()
    camTmp.up.crossVectors(camTmp.right, camTmp.fwd).normalize()
    const x = THREE.MathUtils.lerp(-1.25, 1.25, p) * halfW * s.dir
    g.position
      .copy(camera.position)
      .addScaledVector(camTmp.fwd, depth)
      .addScaledVector(camTmp.right, x)
      .addScaledVector(camTmp.up, -halfH * 0.86)
    g.quaternion.copy(camera.quaternion)
    g.scale.set(1.05 * s.dir, 1.05, 1.05)
    rear.current.rotation.z -= dt * 14
    front.current.rotation.z -= dt * 14
  })

  return (
    <group ref={ref} visible={false}>
      <Line points={BIKE_FRAME} segments color={palette.muted} lineWidth={1.2} />
      <Wheel position={[-0.55, 0.32, 0]} spin={rear} />
      <Wheel position={[0.6, 0.32, 0]} spin={front} />
      <mesh position={[0.52, 0.88, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color={palette.signal} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ─── Kamera rayı ─────────────────────────────────────────────────
// Panel yerine göre odak noktasını kaydırır: panel soldaysa nesne sağda kalır.
const PANEL_OFFSET = { left: [1, 0], right: [-1, 0], center: [0, 1] }

function CameraRig({ reduced, onReady }) {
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
  const camCurve = useMemo(() => new THREE.CatmullRomCurve3(stops.map(s => v3(s.cam)), false, 'centripetal'), [stops])
  const focusCurve = useMemo(() => new THREE.CatmullRomCurve3(stops.map(s => v3(s.focus)), false, 'centripetal'), [stops])
  const curLook = useRef(v3(stops[0].focus))
  const frames = useRef(0)
  const warp = useRef({ from: 0, to: 0, t: 1, dur: 1, jump: 0 })

  // Yalnızca geliştirmede: kamerayı konsoldan incelemek için
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return
    window.__exp = { camera, look: curLook.current, fx }
    return () => delete window.__exp
  }, [camera])

  useFrame(({ clock }, delta) => {
    const first = frames.current === 0
    frames.current++
    if (frames.current === 3) onReady?.()
    scrollStore.reduced = reduced

    // Açılış: ızgara karanlıktan belirir, kamera geri çekilir.
    fx.intro = reduced ? 1 : Math.min(1, fx.intro + delta / 2.4)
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
      w.jump = Math.abs(w.to - w.from)
      w.dur = Math.min(1.8, 0.9 + 0.22 * (w.jump - 1))
    }
    if (w.t < 1) {
      w.t = Math.min(1, w.t + delta / w.dur)
      scrollStore.cam = w.from + (w.to - w.from) * easeInOutQuint(w.t)
      if (w.t === 1) {
        // Varış: hedef düğümden ızgaraya dalga yayılır.
        fx.rippleStart = clock.elapsedTime
        fx.rippleOrigin.fromArray(stops[w.to].focus)
      }
    }
    fx.warp = w.t < 1 && w.jump >= 0.5 ? Math.sin(Math.PI * w.t) : 0

    const fovTarget = 50 + fx.warp * 18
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

    // Açılışta kamera odağa yakından başlar ve geri çekilir.
    if (introEase < 1) tmp.pos.lerpVectors(tmp.look, tmp.pos, 0.3 + 0.7 * introEase)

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

export default function Scene({ reduced, onReady }) {
  const [dpr, setDpr] = useState([1, 2])
  const [degraded, setDegraded] = useState(false)

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 50, near: 0.1, far: 140, position: layout.stops[0].cam }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor flipflops={3} onDecline={() => setDpr(1)} onFallback={() => setDegraded(true)} />
      <color attach="background" args={[palette.void]} />
      <fog attach="fog" args={[palette.void, 12, 72]} />
      <CameraRig reduced={reduced} onReady={onReady} />
      <Lattice />
      <Signal />
      <Beacon position={[0, 0, 0]} size={0.7} />
      <Beacon position={layout.contactPoint} size={1.3} />
      {layout.milestones.map(m => (
        <Milestone key={m.id} m={m} />
      ))}
      {layout.projects.map(p => (
        <ProjectModule key={p.id} p={p} />
      ))}
      {layout.skillClusters.map((c, i) => (
        <SkillCluster key={i} cluster={c} index={i} />
      ))}
      {layout.cameos.map(c => (
        <MotorcycleCameo key={c.id} c={c} />
      ))}
      {!degraded && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.35} luminanceSmoothing={0.25} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
