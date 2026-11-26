'use client'

// Duvarda çok soluk Matrix yağmuru: masanın iki yanında seyrek sütunlar.
// Karakterlerin çoğu neredeyse görünmez; her sütunun yalnızca başı biraz parlar.
// Tek bir instanced çizim — birkaç yüz karakter, ihmal edilebilir maliyet.

import { useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../content'
import { scrollStore } from '../scrollStore'
import { GLYPHS, fontFamily, rng } from './shared'

const ROWS = 18
const CELL = 0.13
const ATLAS = 8 // 8×8 = 64 karakter
const WALL_Z = -1.69

const vertex = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aRow;
  attribute vec3 aCol; // x: tohum, y: hız, z: parlaklık
  varying vec2 vUv;
  varying float vRow;
  varying vec3 vCol;
  void main() {
    vUv = uv;
    vRow = aRow;
    vCol = aCol;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aOffset, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uTime;
  uniform vec3 uHead;
  uniform vec3 uTail;
  varying vec2 vUv;
  varying float vRow;
  varying vec3 vCol;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    float len = ${ROWS.toFixed(1)} + 16.0;
    float head = mod(uTime * vCol.y + vCol.x * len, len);
    float d = head - vRow;
    if (d < 0.0 || d > 10.0) discard;

    float trail = pow(1.0 - d / 10.0, 1.8);
    float isHead = step(d, 0.99);
    float g = floor(hash(vCol.x * 91.7 + vRow * 13.3 + floor(uTime * (1.2 + vCol.x * 2.0))) * 64.0);
    vec2 cell = vec2(mod(g, ${ATLAS.toFixed(1)}), floor(g / ${ATLAS.toFixed(1)}));
    vec2 uv = (cell + vec2(vUv.x, 1.0 - vUv.y)) / ${ATLAS.toFixed(1)};
    uv.y = 1.0 - uv.y;
    float a = texture2D(uAtlas, uv).a;

    vec3 col = mix(uTail, uHead, isHead);
    float alpha = a * mix(trail * 0.16, 0.42, isHead) * vCol.z;
    if (alpha < 0.005) discard;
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
      const c = document.createElement('canvas')
      c.width = 512
      c.height = 512
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.font = `56px ${family}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let i = 0; i < 64; i++) ctx.fillText(GLYPHS[i % GLYPHS.length], (i % ATLAS) * 64 + 32, Math.floor(i / ATLAS) * 64 + 34)
      t = new THREE.CanvasTexture(c)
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

export default function WallRain() {
  const atlas = useGlyphAtlas()

  const geometry = useMemo(() => {
    const r = rng(23)
    const cols = []
    for (let i = 0; i < 80 && cols.length < 30; i++) {
      const x = (r() * 2 - 1) * 7
      if (Math.abs(x) < 1.15) continue // monitörün arkası boş kalsın
      cols.push({ x, top: 1.4 + r() * 2.2, seed: r(), speed: 1.4 + r() * 2.2, bright: 0.4 + r() * 0.6 })
    }
    const count = cols.length * ROWS
    const offsets = new Float32Array(count * 3)
    const rows = new Float32Array(count)
    const colData = new Float32Array(count * 3)
    let i = 0
    cols.forEach(c => {
      for (let row = 0; row < ROWS; row++) {
        offsets.set([c.x, c.top - row * CELL, WALL_Z], i * 3)
        rows[i] = row
        colData.set([c.seed, c.speed, c.bright], i * 3)
        i++
      }
    })
    const g = new THREE.InstancedBufferGeometry()
    const quad = new THREE.PlaneGeometry(CELL * 0.8, CELL)
    g.index = quad.index
    g.setAttribute('position', quad.attributes.position)
    g.setAttribute('uv', quad.attributes.uv)
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3))
    g.setAttribute('aRow', new THREE.InstancedBufferAttribute(rows, 1))
    g.setAttribute('aCol', new THREE.InstancedBufferAttribute(colData, 3))
    g.instanceCount = count
    return g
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
          uHead: { value: new THREE.Color('#9dffbf') },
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
    material.uniforms.uTime.value = scrollStore.reduced ? 5.3 : clock.elapsedTime
  })

  if (!atlas) return null
  return <mesh geometry={geometry} material={material} frustumCulled={false} />
}
