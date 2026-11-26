// Dünya yerleşimi ve kamera durakları — düz diziler, three.js import etmez.
// Böylece DOM katmanı three'yi yüklemeden durak listesini kullanabilir.

import { content } from './content'

const JOURNEY_START = -24
const MILESTONE_GAP = 14
const MAIN_X = 2.5
const BRANCH_X = 7
const PROJECT_GAP = 9
const PROJECT_X = 4

// --- Yolculuk düğümleri ---
let side = 1
const milestones = content.journey.map((m, i) => {
  const z = JOURNEY_START - i * MILESTONE_GAP
  if (m.track === 1) return { ...m, pos: [BRANCH_X, 0, z] }
  side *= -1
  return { ...m, pos: [side * MAIN_X, 0, z] }
})
const journeyEnd = JOURNEY_START - (content.journey.length - 1) * MILESTONE_GAP

// --- Projeler koridoru ---
const PROJECTS_START = journeyEnd - 20
const projects = content.projects.map((p, i) => ({
  ...p,
  pos: [i % 2 === 0 ? -PROJECT_X : PROJECT_X, 0, PROJECTS_START - i * PROJECT_GAP],
}))
const projectsEnd = PROJECTS_START - (content.projects.length - 1) * PROJECT_GAP

// --- Yetenek kümeleri ---
const SKILLS_Z = projectsEnd - 28
const clusterSpread = 6
const skillClusters = content.skills.map((group, i) => ({
  ...group,
  center: [(i - (content.skills.length - 1) / 2) * clusterSpread, 0, SKILLS_Z],
}))

// --- İletişim noktası ---
const CONTACT_Z = SKILLS_Z - 30
const contactPoint = [0, 0, CONTACT_Z]

// --- Sinyal hattı ---
const mainMilestones = milestones.filter(m => m.track === 0)
const signalPath = [
  [0, 0, 4],
  [0, 0, 0],
  ...mainMilestones.map(m => m.pos),
  [0, 0, PROJECTS_START + 8],
  [0, 0, projectsEnd - 6],
  [0, 0, SKILLS_Z],
  contactPoint,
]

// Paralel kollar: önceki ve sonraki ana düğüm arasından sapar.
const branches = milestones
  .map((m, i) => {
    if (m.track !== 1) return null
    const prev = [...milestones.slice(0, i)].reverse().find(x => x.track === 0)
    const next = milestones.slice(i + 1).find(x => x.track === 0)
    return [prev ? prev.pos : [0, 0, 0], m.pos, next ? next.pos : contactPoint]
  })
  .filter(Boolean)

// --- Kamera durakları ---
// panel: HTML panelinin ekrandaki yeri. Kamera hedefi buna göre kaydırılır,
// böylece odak nesnesi panelin karşı tarafında kalır.
const panelFor = x => (x > 0 ? 'left' : 'right')

const stops = [
  { id: 'hero', section: 'hero', kind: 'hero', panel: 'left', focus: [0, 0, 0], cam: [0, 0.6, 9] },
  { id: 'journey', section: 'journey', kind: 'intro', panel: 'left', focus: [0, 0, -40], cam: [-10, 6, -2] },
  ...milestones.map(m => ({
    id: m.id,
    section: 'journey',
    kind: 'milestone',
    panel: panelFor(m.pos[0]),
    focus: m.pos,
    cam: [m.pos[0] * 0.3, 1.4, m.pos[2] + 7.5],
    data: m,
  })),
  { id: 'projects', section: 'projects', kind: 'intro', panel: 'left', focus: [0, 0, PROJECTS_START - 22], cam: [0, 10, PROJECTS_START + 14] },
  ...projects.map(p => ({
    id: p.id,
    section: 'projects',
    kind: 'project',
    panel: panelFor(p.pos[0]),
    focus: p.pos,
    cam: [p.pos[0] * 0.2, 3.4, p.pos[2] + 9],
    data: p,
  })),
  { id: 'skills', section: 'skills', kind: 'skills', panel: 'center', focus: [0, 0, SKILLS_Z], cam: [0, 4, SKILLS_Z + 19] },
  { id: 'contact', section: 'contact', kind: 'contact', panel: 'center', focus: contactPoint, cam: [0, 1, CONTACT_Z + 10] },
]

// Kamera geçişleri: her bölümün son durağından sonraki geçişe bir motif düşer.
const boundaryAfter = ['journey', 'projects', 'skills'].map(section => {
  let last = -1
  stops.forEach((s, i) => {
    if (s.section === section) last = i
  })
  return last
})
// corner: [x, y] ekran köşesi (1 = sağ/üst, -1 = sol/alt)
const CAMEO_CORNERS = [[1, 1], [-1, -1], [-1, 1]]
const cameos = content.cameos
  .slice(0, boundaryAfter.length)
  .map((c, k) => ({ ...c, afterStop: boundaryAfter[k], corner: CAMEO_CORNERS[k % CAMEO_CORNERS.length] }))

// Nokta ızgarasının kapladığı hacim.
const latticeBounds = { x: [-30, 30], y: [-12, 12], z: [CONTACT_Z - 20, 14], step: 3 }

export const layout = {
  stops,
  milestones,
  projects,
  skillClusters,
  contactPoint,
  signalPath,
  branches,
  cameos,
  latticeBounds,
}

// Her bölümün ilk durağı — navigasyon ve klavye kısayolları için.
export const sectionStartIndex = stops.reduce((acc, s, i) => {
  if (acc[s.section] === undefined) acc[s.section] = i
  return acc
}, {})
