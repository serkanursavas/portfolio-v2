'use client'

import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { layout } from './layout'
import { palette } from './content'
import CameraRig from './scene/CameraRig'
import Desk from './scene/Desk'

// paused: masaüstü (HTML) ekranı kapladığında 3D çizim durur; pil ve işlemci boşa harcanmaz.
export default function Scene({ lang, reduced, onReady, paused }) {
  const [dpr, setDpr] = useState([1, 2])
  const [degraded, setDegraded] = useState(false)

  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={dpr}
      camera={{ fov: 50, near: 0.05, far: 60, position: layout.stops[0].cam }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor flipflops={3} onDecline={() => setDpr(1)} onFallback={() => setDegraded(true)} />
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.bg, 11, 34]} />
      <ambientLight intensity={0.7} color="#a9b7cc" />
      <directionalLight position={[4, 8, 6]} intensity={0.75} color="#cfd8e6" />
      {/* Soldan yumuşak, serin dolgu ışığı: sandalye ve masa bacakları karanlıkta kaybolmasın */}
      <directionalLight position={[-6, 4, 7]} intensity={0.35} color="#9fb4d6" />
      <hemisphereLight args={['#2b3a52', '#120d08', 0.7]} />

      <CameraRig reduced={reduced} onReady={onReady} />
      <Desk lang={lang} />

      {!degraded && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.9} luminanceSmoothing={0.05} />
          <Noise premultiply opacity={0.35} />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
