// Kamera durakları ve masaüstü oturumu — düz diziler, three.js import etmez.
//
// Akış:
//   1. Masa (3D): eski bilgisayar, isim ekranda.
//   2. Açılış (3D): kamera ekrana yaklaşır, BIOS satırları akar.
//   3. Masaüstü (HTML): ekran sayfayı kaplar; eski bir Linux masaüstü. Her durak
//      terminale yazılan bir komut ve çıktısıdır. Kamera bu sırada sabit kalır.
//   4. İletişim (3D): kamera masaya geri çekilir.

import { content } from './content'

// ─── Masa ────────────────────────────────────────────────────────
export const desk = {
  screen: { center: [0, 0.14, 0.145], size: [1.46, 1.1] },
  monitor: [0, 0.1, 0],
  keyboard: [0, -0.715, 1.0],
  tower: [-1.95, -0.16, -0.25],
  lamp: [1.75, -0.75, -0.35],
  mug: [1.15, -0.62, 0.75],
}

const BOOT_CAM = [0, 0.14, 1.12]

// Masaüstü (terminal) durağı: kamera monitörün önünde sabit kalır.
const shell = (id, section, cwd, cmd, out) => ({
  id,
  section,
  kind: 'shell',
  world: 'desk',
  shell: true,
  panel: 'left',
  focus: desk.screen.center,
  cam: BOOT_CAM,
  cwd,
  cmd,
  out,
})

const stops = [
  { id: 'hero', section: 'hero', kind: 'hero', world: 'desk', panel: 'left', focus: [0, 0.02, 0], cam: [2.05, 0.55, 3.7], crt: 'hero' },
  { id: 'journey', section: 'journey', kind: 'intro', world: 'desk', panel: 'left', focus: desk.screen.center, cam: BOOT_CAM, crt: 'boot' },
  shell('sh-journey', 'journey', '~', 'cd ~/journey && ls', { type: 'ls', items: content.journey.map(m => m.file) }),
  ...content.journey.map(m => shell(m.id, 'journey', '~/journey', `cat ${m.file}`, { type: 'cat', data: m })),
  shell('projects', 'projects', '~/journey', 'cd ~/projects && ls', { type: 'ls', items: content.projects.map(p => `${p.slug}/`) }),
  ...content.projects.map(p => shell(p.id, 'projects', '~/projects', `open ${p.slug}`, { type: 'open', data: p })),
  shell('skills', 'skills', '~/projects', 'neofetch', { type: 'neofetch' }),
  { id: 'contact', section: 'contact', kind: 'contact', world: 'desk', panel: 'right', focus: [-0.1, 0.0, 0], cam: [-2.2, 0.75, 3.4], crt: 'contact' },
]

// Motosiklet şakası hangi terminal adımından hemen önce oynar
const cameos = content.cameos.map(c => ({ ...c, stop: stops.findIndex(s => s.id === c.before) }))

export const layout = { stops, cameos }

// Her bölümün ilk durağı — navigasyon ve klavye kısayolları için.
export const sectionStartIndex = stops.reduce((acc, s, i) => {
  if (acc[s.section] === undefined) acc[s.section] = i
  return acc
}, {})
