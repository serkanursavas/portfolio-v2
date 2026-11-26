// Sinyal — tüm içerik tek kaynaktan.
// Greybox aşaması: CV kısımları yer tutucu, Faz 3'te gerçek verilerle dolacak.

export const content = {
  hero: {
    name: 'Serkan Ursavaş',
    role: 'Full-stack developer',
    line: 'Java · Spring Boot · Vue · React Native',
  },

  // Yolculuk (CV). track: 0 = ana hat, 1 = paralel kol (aynı döneme düşen işler).
  journey: [
    { id: 'm-uni', years: '20XX — 20XX', title: 'University', place: 'Placeholder', track: 0 },
    { id: 'm-freelance', years: '20XX — 20XX', title: 'Freelance web work', place: 'Placeholder', track: 1 },
    { id: 'm-frontend', years: '20XX — 20XX', title: 'Front-end developer', place: 'Placeholder', track: 0 },
    { id: 'm-mobile', years: '20XX — 20XX', title: 'Mobile — React Native', place: 'Placeholder', track: 0 },
    { id: 'm-now', years: '20XX — now', title: 'Full-stack developer', place: 'Placeholder', track: 0, now: true },
  ],

  projects: [
    { id: 'p-404-squad', title: '404 Squad', blurb: 'Placeholder description.' },
    { id: 'p-bachira', title: 'Bachira Online Shop', blurb: 'Placeholder description.' },
    { id: 'p-portfolio', title: 'Portfolio', blurb: 'Placeholder description.' },
    { id: 'p-blog', title: "Serkan's Blog", blurb: 'Placeholder description.' },
    { id: 'p-survey', title: 'Survey Master', blurb: 'Placeholder description.' },
    { id: 'p-your-chat', title: 'Your Chat', blurb: 'Placeholder description.' },
  ],

  // Şimdilik canlı API'deki liste; Faz 3'te güncellenecek.
  skills: [
    { category: 'Languages', items: ['C', 'CSS', 'HTML', 'Java', 'JavaScript', 'PHP', 'Python', 'SCSS'] },
    { category: 'Frameworks', items: ['Ant Design', 'Laravel', 'Next.js', 'React', 'React Native', 'Spring Boot', 'Tailwind CSS'] },
    { category: 'Tools', items: ['Figma', 'Firebase', 'Git', 'MongoDB', 'MySQL'] },
  ],

  contact: {
    email: 'serkan.ursavas@icloud.com',
    links: [
      { label: 'GitHub', href: 'https://github.com/serkanursavas' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/serkanursavas/' },
    ],
  },

  // "Kara kedi" anları: bölüm geçişlerinde köşede bir an görünüp kaybolan kişisel motifler.
  // Sırayla şu geçişlere yerleşir: yolculuk→projeler, projeler→yetenekler, yetenekler→iletişim.
  cameos: [
    { id: 'cameo-1', note: 'placeholder motif 1' },
    { id: 'cameo-2', note: 'placeholder motif 2' },
    { id: 'cameo-3', note: 'placeholder motif 3' },
  ],
}

export const sections = [
  { id: 'hero', label: 'Intro' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

export const palette = {
  void: '#060708',
  grid: '#3A414A',
  ink: '#E8E6E3',
  muted: '#8B929B',
  signal: '#5CF2A0',
  live: '#FF4D3D',
}
