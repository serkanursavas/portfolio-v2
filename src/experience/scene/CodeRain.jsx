'use client'

// Ölçülü kod yağmuru: koridorun iki yanında seyrek sütunlar. Karakterlerin çoğu
// soluk; her sütunda yalnızca "baş" karakter kehribar renkte parlar.

import { useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { INSIDE_Y, layout } from '../layout'
import { palette } from '../content'
import { scrollStore } from '../scrollStore'
import { GLYPHS, fontFamily, fx, makeCanvasTexture, rng } from './shared'

const ROWS = 22
const CELL = 0.38
const ATLAS = 8 // 8×8 = 64 karakter

const vertex = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aRow;
  attribute vec3 aCol; // x: tohum, y: hız, z: parlaklık
  varying vec2 vUv;
  varying float vRow;
  varying vec3 vCol;
  varying float vFade;
  void main() {
    vUv = uv;
    vRow = aRow;
    vCol = aCol;
    vec4 mv = modelViewMatrix * vec4(position + aOffset, 1.0);
    vFade = 1.0 - smoothstep(12.0, 44.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uHead;
  uniform vec3 uTail;
  varying vec2 vUv;
  varying float vRow;
  varying vec3 vCol;
  varying float vFade;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    float len = ${ROWS.toFixed(1)} + 14.0;
    float head = mod(uTime * vCol.y + vCol.x * len, len);
    float d = head - vRow;
    if (d < 0.0 || d > 12.0) discard;

    float trail = pow(1.0 - d / 12.0, 1.6);
    float isHead = step(d, 0.99);
    float g = floor(hash(vCol.x * 91.7 + vRow * 13.3 + floor(uTime * (1.5 + vCol.x * 3.0))) * 64.0);
    vec2 cell = vec2(mod(g, ${ATLAS.toFixed(1)}), floor(g / ${ATLAS.toFixed(1)}));
    vec2 uv = (cell + vec2(vUv.x, 1.0 - vUv.y)) / ${ATLAS.toFixed(1)};
    uv.y = 1.0 - uv.y;
    float a = texture2D(uAtlas, uv).a;

    vec3 col = mix(uTail, uHead, isHead);
    float alpha = a * mix(trail * 0.38, 1.0, isHead) * vCol.z * vFade * uIntensity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`

function useGlyphAtlas() {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let t
    let dead = false
    const family = fontFamily('--font-crt')
    const draw = () => {
      if (dead) return
      t = makeCanvasTexture(512, 512, ctx => {
        ctx.clearRect(0, 0, 512, 512)
        ctx.fillStyle = '#fff'
        ctx.font = `56px ${family}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        for (let i = 0; i < 64; i++) {
          const ch = GLYPHS[i % GLYPHS.length]
          ctx.fillText(ch, (i % ATLAS) * 64 + 32, Math.floor(i / ATLAS) * 64 + 34)
        }
      })
      t.colorSpace = THREE.NoColorSpace
      setTex(t)
    }
    document.fonts?.load(`56px ${family}`).then(draw, draw)
    return () => {
      dead = true
      t?.dispose()
    }
  }, [])
  return tex
}

export default function CodeRain() {
  const atlas = useGlyphAtlas()

  const { geometry, count } = useMemo(() => {
    const r = rng(11)
    const { zStart, zEnd } = layout.insideRange
    const cols = []
    for (let i = 0; i < 200 && cols.length < 130; i++) {
      const sideX = (3.6 + r() * 10) * (r() < 0.5 ? -1 : 1)
      const z = zEnd + r() * (zStart - zEnd)
      cols.push({ x: sideX, z, seed: r(), speed: 3 + r() * 5, bright: 0.35 + r() * 0.65 })
    }
    const count = cols.length * ROWS
    const offsets = new Float32Array(count * 3)
    const rows = new Float32Array(count)
    const colData = new Float32Array(count * 3)
    let i = 0
    cols.forEach(c => {
      for (let row = 0; row < ROWS; row++) {
        offsets.set([c.x, INSIDE_Y + 0.3 + (ROWS - row) * CELL * 0.8, c.z], i * 3)
        rows[i] = row
        colData.set([c.seed, c.speed, c.bright], i * 3)
        i++
      }
    })
    const g = new THREE.InstancedBufferGeometry()
    const quad = new THREE.PlaneGeometry(CELL * 0.82, CELL)
    g.index = quad.index
    g.setAttribute('position', quad.attributes.position)
    g.setAttribute('uv', quad.attributes.uv)
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3))
    g.setAttribute('aRow', new THREE.InstancedBufferAttribute(rows, 1))
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(colData, 3))
    g.instanceCount = count
    return { geometry: g, count }
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uAtlas: { value: null },
          uTime: { value: 0 },
          uIntensity: { value: 1 },
          uHead: { value: new THREE.Color('#FFD08A') },
          uTail: { value: new THREE.Color(palette.accent) },
        },
      }),
    []
  )
  useEffect(() => {
    material.uniforms.uAtlas.value = atlas
  }, [atlas, material])
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material]
  )

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = scrollStore.reduced ? 3.7 : clock.elapsedTime
    material.uniforms.uIntensity.value = 1.0 + fx.warp * 0.5
  })

  if (!atlas) return null
  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} userData={{ count }} />
}
