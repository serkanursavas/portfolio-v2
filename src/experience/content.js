// Tüm içerik tek kaynaktan. Proje / durak eklemek için yalnızca bu dosyayı düzenle.
// Çevrilebilir metinler { en, tr } nesnesidir; t(value, lang) ile okunur.
// Gizlilik seviyesi 2: telefon, eski stajlar, ön lisans, staj şirket adları ve şehirler yok;
// e-posta düz metin olarak sayfada durmaz, tıklayınca kopyalanır.

export const LANGS = ['en', 'tr']

export const t = (value, lang) => (value && typeof value === 'object' && !Array.isArray(value) ? value[lang] ?? value.en : value)

export const site = {
  url: 'https://serkanursavas.me',
  name: 'Serkan Ursavaş',
  meta: {
    title: { en: 'Serkan Ursavaş — Full-stack developer', tr: 'Serkan Ursavaş — Full-stack geliştirici' },
    description: {
      en: 'Full-stack developer. Java / Spring Boot, Vue, React and React Native — web and mobile products end to end.',
      tr: 'Full-stack geliştirici. Java / Spring Boot, Vue, React ve React Native ile uçtan uca web ve mobil ürünler.',
    },
  },
}

export const ui = {
  sections: {
    hero: { en: 'Power on', tr: 'Açılış' },
    journey: { en: 'Journey', tr: 'Yolculuk' },
    projects: { en: 'Projects', tr: 'Projeler' },
    skills: { en: 'Skills', tr: 'Yetenekler' },
    contact: { en: 'Contact', tr: 'İletişim' },
  },
  intro: {
    journey: { en: 'Booting the story, from the first day of university.', tr: 'Hikâye yükleniyor; üniversitenin ilk gününden başlayarak.' },
    projects: { en: 'Expansion cards — things I built.', tr: 'Genişleme kartları — yaptığım işler.' },
  },
  hint: { en: 'scroll · ↑ ↓ · 1–5', tr: 'kaydır · ↑ ↓ · 1–5' },
  kind: {
    education: { en: 'education', tr: 'eğitim' },
    work: { en: 'work', tr: 'iş' },
  },
  project: { en: 'card', tr: 'kart' },
  blog: { en: 'Blog', tr: 'Blog' },
  copyEmail: { en: 'Copy email address', tr: 'E-posta adresini kopyala' },
  copied: { en: 'Copied', tr: 'Kopyalandı' },
  boot: {
    renderer: { en: 'power on', tr: 'güç açılıyor' },
    lattice: { en: 'warming up the tube', tr: 'tüp ısınıyor' },
    signal: { en: 'ready', tr: 'hazır' },
  },
  skip: { en: 'Skip to content', tr: 'İçeriğe geç' },
  live: { en: 'live', tr: 'şu an' },
}

export const content = {
  hero: {
    role: { en: 'Full-stack developer', tr: 'Full-stack geliştirici' },
    stack: 'Java · Spring Boot · Vue · React · React Native',
    tagline: {
      en: 'I build web and mobile products end to end — from the database to the last pixel.',
      tr: 'Web ve mobil ürünleri uçtan uca geliştiriyorum — veritabanından son piksele.',
    },
    location: { en: 'Turkey', tr: 'Türkiye' },
  },

  // Yolculuk — üniversiteyle başlar. chip: anakarttaki çipin üstünde yazan kısa etiket.
  journey: [
    {
      id: 'm-uni',
      kind: 'education',
      years: '2018',
      chip: { en: 'UNI', tr: 'ÜNİ' },
      title: { en: 'Started Computer Engineering', tr: 'Bilgisayar Mühendisliği’ne başladım' },
      org: { en: 'Çukurova University', tr: 'Çukurova Üniversitesi' },
    },
    {
      id: 'm-intern',
      kind: 'work',
      years: '2023',
      chip: { en: 'INTERN', tr: 'STAJ' },
      title: { en: 'Two full-stack internships', tr: 'İki full-stack staj' },
      note: {
        en: 'Built a CRM application and a survey application with React, Tailwind CSS and Laravel.',
        tr: 'React, Tailwind CSS ve Laravel ile bir CRM ve bir anket uygulaması geliştirdim.',
      },
    },
    {
      id: 'm-grad',
      kind: 'education',
      years: '2023',
      chip: { en: 'GRAD', tr: 'MEZUN' },
      title: { en: 'Graduated', tr: 'Mezun oldum' },
      org: { en: 'BSc, Computer Engineering', tr: 'Lisans, Bilgisayar Mühendisliği' },
      note: {
        en: 'Final project: Your Chat, a real-time chat app (React, Firebase, Ant Design).',
        tr: 'Bitirme projesi: Your Chat, gerçek zamanlı sohbet uygulaması (React, Firebase, Ant Design).',
      },
    },
    {
      id: 'm-ind',
      kind: 'work',
      years: { en: '2024 — now', tr: '2024 — şimdi' },
      chip: 'CPU',
      title: { en: 'Full-stack developer', tr: 'Full-stack geliştirici' },
      org: 'IND Bilişim',
      note: {
        en: 'Java / Spring Boot and Vue on an enterprise, multi-tenant management platform.',
        tr: 'Kurumsal, çok kiracılı bir yönetim platformunda Java / Spring Boot ve Vue.',
      },
      now: true,
    },
  ],

  projects: [
    {
      id: 'p-404-squad',
      title: '404 Squad',
      blurb: {
        en: 'Runs a group’s weekly five-a-side football: squads, match sign-ups, line-ups, player ratings and push notifications. Web, iOS and Android.',
        tr: 'Bir grubun haftalık halı saha maçlarını yönetir: kadro, maç katılımı, takım dağılımı, oyuncu puanlama ve push bildirimleri. Web, iOS ve Android.',
      },
      tech: ['React', 'TypeScript', 'React Native', 'Spring Boot', 'PostgreSQL'],
      links: [{ label: 'GitHub', href: 'https://github.com/serkanursavas/404-backend' }],
    },
    {
      id: 'p-portfolio',
      title: 'Portfolio',
      blurb: {
        en: 'This site: Next.js and Three.js on the front, a Go + Redis API with an admin panel behind it, self-hosted with a GitHub Actions deploy.',
        tr: 'Bu site: önde Next.js ve Three.js, arkada admin paneli olan Go + Redis API; GitHub Actions ile kendi sunucumda.',
      },
      tech: ['Next.js', 'Three.js', 'Go', 'Redis'],
      links: [{ label: 'GitHub', href: 'https://github.com/serkanursavas/portfolio-v2' }],
    },
    {
      id: 'p-bachira',
      title: 'Bachira Online Shop',
      blurb: {
        en: 'An online store with a cart, customer accounts, orders and payments.',
        tr: 'Sepet, müşteri hesapları, sipariş ve ödeme içeren bir online mağaza.',
      },
      tech: ['Laravel', 'Vue', 'PHP'],
      links: [],
    },
    {
      id: 'p-your-chat',
      title: 'Your Chat',
      blurb: {
        en: 'Real-time chat app and my university final project.',
        tr: 'Gerçek zamanlı sohbet uygulaması; üniversite bitirme projem.',
      },
      tech: ['React', 'Firebase', 'Ant Design', 'Tailwind CSS'],
      links: [{ label: 'GitHub', href: 'https://github.com/serkanursavas/your-chat' }],
    },
    {
      id: 'p-survey',
      title: 'Survey Master',
      blurb: {
        en: 'Create surveys, share them and collect answers. Built during an internship.',
        tr: 'Anket oluştur, paylaş, cevapları topla. Bir stajda geliştirdim.',
      },
      tech: ['React', 'Laravel', 'Tailwind CSS'],
      links: [{ label: 'GitHub', href: 'https://github.com/serkanursavas/laravel-react-survey' }],
    },
    {
      id: 'p-blog',
      title: "Serkan's Blog",
      blurb: {
        en: 'A Markdown-driven blog built with Next.js.',
        tr: 'Next.js ile yazılmış, Markdown tabanlı bir blog.',
      },
      tech: ['Next.js'],
      links: [{ label: 'Live', href: 'https://blog-app-seven-chi.vercel.app' }],
    },
  ],

  skills: [
    {
      category: { en: 'Languages', tr: 'Diller' },
      items: ['Java', 'JavaScript', 'TypeScript', 'Go', 'PHP', 'SQL', 'HTML', 'CSS / SCSS'],
    },
    {
      category: { en: 'Front end & mobile', tr: 'Ön yüz & mobil' },
      items: ['Vue', 'React', 'Next.js', 'React Native', 'Redux', 'Tailwind CSS'],
    },
    {
      category: { en: 'Back end & data', tr: 'Arka uç & veri' },
      items: ['Spring Boot', 'Laravel', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Firebase'],
    },
    {
      category: { en: 'Tools', tr: 'Araçlar' },
      items: ['Git', 'Docker', 'GitHub Actions', 'nginx', 'Vite', 'Figma'],
    },
  ],

  contact: {
    // Adres parçalı tutulur; sayfada düz metin olarak durmaz, tıklayınca birleştirilip kopyalanır.
    email: { user: 'serkan.ursavas', domain: 'icloud.com' },
    line: {
      en: 'Open to new projects and conversations.',
      tr: 'Yeni projelere ve sohbetlere açığım.',
    },
    links: [
      { label: 'GitHub', href: 'https://github.com/serkanursavas' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/serkanursavas/' },
    ],
  },

  // "Kara kedi": bölüm geçişinde köşeden bir an geçen kişisel motif.
  cameos: [{ id: 'motorcycle', after: 'projects' }],
}

export const sections = ['hero', 'journey', 'projects', 'skills', 'contact']

// Palet 2 — Gece Mavisi & Kehribar
export const palette = {
  bg: '#131A25',
  surface: '#1B2431',
  line: '#26313F',
  ink: '#E9E4D8',
  soft: '#C3C7CE',
  muted: '#8E99A8',
  accent: '#E8A851',
  tail: '#FF5A4D',
  // Masa sahnesi
  wall: '#151D29',
  desk: '#2A2520',
  plastic: '#CFC6B4',
  plasticDark: '#B8AE99',
  // Anakart
  pcb: '#1A3142',
  trace: '#3A5670',
  chip: '#0E141C',
  phosphorBg: '#140F07',
}
