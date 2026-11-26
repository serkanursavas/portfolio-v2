'use client'

import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { layout } from './layout'
import { palette } from './content'
import CameraRig from './scene/CameraRig'
import Desk from './scene/Desk'
import Board from './scene/Board'
import CodeRain from './scene/CodeRain'
import Parts from './scene/Parts'
import Motorcycle from './scene/Motorcycle'

export default function Scene({ lang, reduced, onReady }) {
  const [dpr, setDpr] = useState([1, 2])
  const [degraded, setDegraded] = useState(false)

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 50, near: 0.05, far: 120, position: layout.stops[0].cam }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor flipflops={3} onDecline={() => setDpr(1)} onFallback={() => setDegraded(true)} />
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.bg, 9, 52]} />
      <ambientLight intensity={0.75} color="#a9b7cc" />
      <directionalLight position={[4, 8, 6]} intensity={0.9} color="#cfd8e6" />
      <hemisphereLight args={['#2b3a52', '#120d08', 0.5]} />

      <CameraRig reduced={reduced} onReady={onReady} />
      <Desk lang={lang} />
      <Board />
      <CodeRain />
      <Parts lang={lang} />
      {layout.cameos.map(c => (
        <Motorcycle key={c.id} c={c} />
      ))}

      {!degraded && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.55} luminanceSmoothing={0.2} />
          <Noise premultiply opacity={0.35} />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
