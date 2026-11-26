'use client'

// Oda: duvar, zemin, bacaklı masa, ofis sandalyesi ve yumuşak temas gölgeleri.
// Gölgeler sahne kurulurken bir kez hesaplanır (frames={1}); her karede maliyeti yoktur.

import { ContactShadows, RoundedBox } from '@react-three/drei'
import { desk } from '../layout'
import { palette } from '../content'

const TOP_Y = desk.topY // masa üst yüzeyi
const FLOOR_Y = desk.floorY
const TOP = { w: 6.4, d: 2.8, h: 0.12, z: 0.25 }
const LEG = 0.14

function Table() {
  const legH = TOP_Y - TOP.h - FLOOR_Y
  const legY = FLOOR_Y + legH / 2
  const xs = [-TOP.w / 2 + 0.25, TOP.w / 2 - 0.25]
  const zs = [TOP.z - TOP.d / 2 + 0.25, TOP.z + TOP.d / 2 - 0.25]
  const wood = { color: palette.desk, roughness: 0.85 }
  const metal = { color: '#262e39', roughness: 0.45, metalness: 0.5 }
  return (
    <group>
      {/* Üst tabla, ön kenarı yuvarlatılmış */}
      <RoundedBox args={[TOP.w, TOP.h, TOP.d]} radius={0.03} smoothness={2} position={[0, TOP_Y - TOP.h / 2, TOP.z]}>
        <meshStandardMaterial {...wood} />
      </RoundedBox>
      {/* Metal bacaklar */}
      {xs.flatMap(x =>
        zs.map(z => (
          <mesh key={`${x}${z}`} position={[x, legY, z]}>
            <boxGeometry args={[LEG, legH, LEG]} />
            <meshStandardMaterial {...metal} />
          </mesh>
        ))
      )}
      {/* Yan ve arka bağlantı kirişleri */}
      {xs.map(x => (
        <mesh key={`s${x}`} position={[x, TOP_Y - TOP.h - 0.12, TOP.z]}>
          <boxGeometry args={[LEG, 0.1, TOP.d - 0.5]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      ))}
      <mesh position={[0, TOP_Y - TOP.h - 0.12, zs[0]]}>
        <boxGeometry args={[TOP.w - 0.5, 0.1, LEG]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* Arka panel */}
      <mesh position={[0, TOP_Y - TOP.h - 0.75, zs[0] + 0.02]}>
        <boxGeometry args={[TOP.w - 0.6, 1.1, 0.04]} />
        <meshStandardMaterial color={palette.desk} roughness={0.9} />
      </mesh>
    </group>
  )
}

function Chair() {
  const [x, , z] = desk.chair
  const seatY = FLOOR_Y + 2.05
  const fabric = { color: '#2a3442', roughness: 0.95 }
  const metal = { color: '#353e4a', roughness: 0.4, metalness: 0.6 }
  return (
    <group position={[x, 0, z]} rotation={[0, desk.chairRotation, 0]}>
      {/* Beş kollu ayak ve tekerlekler */}
      {[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.38, FLOOR_Y + 0.2, 0]}>
              <boxGeometry args={[0.76, 0.07, 0.12]} />
              <meshStandardMaterial {...metal} />
            </mesh>
            <mesh position={[0.74, FLOOR_Y + 0.08, 0]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#0e1218" roughness={0.6} />
            </mesh>
          </group>
        )
      })}
      {/* Amortisör */}
      <mesh position={[0, (FLOOR_Y + 0.22 + seatY) / 2, 0]}>
        <cylinderGeometry args={[0.06, 0.08, seatY - FLOOR_Y - 0.22, 16]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* Oturak */}
      <RoundedBox args={[1.25, 0.2, 1.15]} radius={0.08} smoothness={3} position={[0, seatY, 0]}>
        <meshStandardMaterial {...fabric} />
      </RoundedBox>
      {/* Sırtlık ve taşıyıcısı */}
      <mesh position={[0, seatY + 0.35, -0.55]}>
        <boxGeometry args={[0.12, 0.6, 0.06]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <RoundedBox args={[1.15, 1.35, 0.16]} radius={0.08} smoothness={3} position={[0, seatY + 1.05, -0.62]} rotation={[-0.1, 0, 0]}>
        <meshStandardMaterial {...fabric} />
      </RoundedBox>
      {/* Kolçaklar */}
      {[-0.66, 0.66].map(ax => (
        <group key={ax}>
          <mesh position={[ax, seatY + 0.3, -0.05]}>
            <boxGeometry args={[0.06, 0.5, 0.06]} />
            <meshStandardMaterial {...metal} />
          </mesh>
          <RoundedBox args={[0.14, 0.07, 0.6]} radius={0.03} smoothness={2} position={[ax, seatY + 0.56, 0]}>
            <meshStandardMaterial {...fabric} />
          </RoundedBox>
        </group>
      ))}
    </group>
  )
}

export default function Room() {
  return (
    <group>
      {/* Duvar ve zemin */}
      <mesh position={[0, 2, -1.7]}>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color={palette.wall} roughness={1} />
      </mesh>
      <mesh position={[0, FLOOR_Y, 4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color="#151d28" roughness={0.95} />
      </mesh>
      <Table />
      <Chair />
      {/* Temas gölgeleri: masa üstündeki nesneler ve zemindeki mobilyalar */}
      <ContactShadows position={[0, TOP_Y + 0.002, TOP.z]} scale={[TOP.w, TOP.d]} far={1.2} blur={2.2} opacity={0.6} resolution={512} frames={1} color="#000000" />
      <ContactShadows position={[0, FLOOR_Y + 0.002, 1.2]} scale={[12, 8]} far={4} blur={3} opacity={0.55} resolution={512} frames={1} color="#000000" />
    </group>
  )
}
