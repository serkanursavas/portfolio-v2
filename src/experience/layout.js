// Dünya yerleşimi ve kamera durakları — düz diziler, three.js import etmez.
// Böylece DOM katmanı three'yi yüklemeden durak listesini kullanabilir.
//
// İki dünya var:
//   desk   — masadaki eski bilgisayar (y ≈ 0)
//   inside — bilgisayarın içi: anakart (y = INSIDE_Y)
// Dünyalar arası geçişler bir parlamayla kesilir; kamera o aralıkta görünmez.

import { content } from './content'

export const INSIDE_Y = -400
const P = (x, y, z) => [x, INSIDE_Y + y, z]

// ─── Masa ────────────────────────────────────────────────────────
export const desk = {
  screen: { center: [0, 0.14, 0.145], size: [1.46, 1.1] },
  monitor: [0, 0.1, 0],
  keyboard: [0, -0.715, 1.0],
  tower: [-1.95, -0.16, -0.25],
  lamp: [1.75, -0.75, -0.35],
  mug: [1.15, -0.62, 0.75],
}

// ─── Anakart: yolculuk çipleri ───────────────────────────────────
const MILESTONE_GAP = 15
const milestones = content.journey.map((m, i) => {
  const side = i % 2 === 0 ? -1 : 1
  return { ...m, pos: P(side * 2.4, 0, -14 - i * MILESTONE_GAP) }
})
const journeyEnd = -14 - (content.journey.length - 1) * MILESTONE_GAP

// ─── Projeler: genişleme kartları ────────────────────────────────
const PROJECTS_START = journeyEnd - 24
const PROJECT_GAP = 9
const projects = content.projects.map((p, i) => {
  const side = i % 2 === 0 ? -1 : 1
  return { ...p, side, pos: P(side * 3.2, 0, PROJECTS_START - i * PROJECT_GAP) }
})
const projectsEnd = PROJECTS_START - (content.projects.length - 1) * PROJECT_GAP

// ─── Yetenekler: RAM modülleri ───────────────────────────────────
const SKILLS_Z = projectsEnd - 26
const ramSticks = content.skills.map((group, i) => ({
  ...group,
  pos: P((i - (content.skills.length - 1) / 2) * 3.4, 0, SKILLS_Z),
}))

// Kod yağmuru ve anakart bu z aralığını kaplar
const insideRange = { zStart: 12, zEnd: SKILLS_Z - 24 }

// Ana veri yolu: koridorun ortasından düz gider; her durağa kısa bir kol uzanır.
const bus = [P(0, 0.02, 10), P(0, 0.02, SKILLS_Z + 3)]
const busTaps = [
  ...milestones.map(m => [P(0, 0.02, m.pos[2]), P(m.pos[0] * 0.62, 0.02, m.pos[2])]),
  ...projects.map(p => [P(0, 0.02, p.pos[2]), P(p.pos[0] * 0.55, 0.02, p.pos[2])]),
  [P(-((content.skills.length - 1) / 2) * 3.4, 0.02, SKILLS_Z + 3), P(((content.skills.length - 1) / 2) * 3.4, 0.02, SKILLS_Z + 3)],
]

// ─── Kamera durakları ────────────────────────────────────────────
// panel: HTML panelinin ekrandaki yeri; kamera hedefi buna göre kaydırılır.
const panelFor = x => (x > 0 ? 'left' : 'right')

const stops = [
  { id: 'hero', section: 'hero', kind: 'hero', world: 'desk', panel: 'left', focus: [0, 0.02, 0], cam: [2.05, 0.55, 3.7], screen: 'hero' },
  { id: 'journey', section: 'journey', kind: 'intro', world: 'desk', panel: 'left', focus: desk.screen.center, cam: [0, 0.14, 1.12], screen: 'boot' },
  ...milestones.map(m => ({
    id: m.id,
    section: 'journey',
    kind: 'milestone',
    world: 'inside',
    panel: panelFor(m.pos[0]),
    focus: m.pos,
    cam: [m.pos[0] * 0.25, m.pos[1] + 2.8, m.pos[2] + 6],
    data: m,
  })),
  { id: 'projects', section: 'projects', kind: 'intro', world: 'inside', panel: 'left', focus: P(0, 0, PROJECTS_START - 20), cam: P(0, 7.5, PROJECTS_START + 13) },
  ...projects.map(p => ({
    id: p.id,
    section: 'projects',
    kind: 'project',
    world: 'inside',
    panel: panelFor(p.pos[0]),
    focus: [p.pos[0], p.pos[1] + 0.9, p.pos[2]],
    cam: [p.pos[0] * 0.3, p.pos[1] + 1.7, p.pos[2] + 5.6],
    data: p,
  })),
  { id: 'skills', section: 'skills', kind: 'skills', world: 'inside', panel: 'center', focus: P(0, 0.7, SKILLS_Z), cam: P(0, 2.6, SKILLS_Z + 11) },
  { id: 'contact', section: 'contact', kind: 'contact', world: 'desk', panel: 'right', focus: [-0.1, 0.0, 0], cam: [-2.2, 0.75, 3.4], screen: 'contact' },
]

// Motif, ilgili bölümün son durağından sonraki geçişte belirir.
const lastStopOf = section => stops.reduce((last, s, i) => (s.section === section ? i : last), -1)
// Motosiklet anakart üzerinde, RAM modüllerinin arkasındaki hattan soldan sağa geçer.
const cameos = content.cameos.map(c => ({
  ...c,
  afterStop: lastStopOf(c.after),
  path: [P(-14, 0, SKILLS_Z - 8), P(14, 0, SKILLS_Z - 8)],
}))

export const layout = {
  stops,
  milestones,
  projects,
  ramSticks,
  bus,
  busTaps,
  cameos,
  insideRange,
}

// Her bölümün ilk durağı — navigasyon ve klavye kısayolları için.
export const sectionStartIndex = stops.reduce((acc, s, i) => {
  if (acc[s.section] === undefined) acc[s.section] = i
  return acc
}, {})
