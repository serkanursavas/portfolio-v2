// Sinyal — tüm içerik tek kaynaktan. Proje / CV eklemek için yalnızca bu dosyayı düzenle.
// Çevrilebilir metinler { en, tr } nesnesidir; t(value, lang) ile okunur.

export const LANGS = ['en', 'tr']

export const t = (value, lang) => (value && typeof value === 'object' && !Array.isArray(value) ? value[lang] ?? value.en : value)

export const site = {
  url: 'https://serkanursavas.me',
  name: 'Serkan Ursavaş',
  meta: {
    title: { en: 'Serkan Ursavaş — Full-stack developer', tr: 'Serkan Ursavaş — Full-stack geliştirici' },
    description: {
      en: 'Full-stack developer in Adana, Turkey. Java / Spring Boot, Vue, React and React Native — web and mobile products end to end.',
      tr: "Adana'da full-stack geliştirici. Java / Spring Boot, Vue, React ve React Native ile web ve mobil ürünler.",
    },
  },
}

export const ui = {
  sections: {
    hero: { en: 'Signal', tr: 'Sinyal' },
    journey: { en: 'Journey', tr: 'Yolculuk' },
    projects: { en: 'Projects', tr: 'Projeler' },
    skills: { en: 'Skills', tr: 'Yetenekler' },
    contact: { en: 'Contact', tr: 'İletişim' },
  },
  intro: {
    journey: { en: 'Education and work, in order.', tr: 'Eğitim ve iş, sırasıyla.' },
    projects: { en: 'Selected work.', tr: 'Seçili işler.' },
  },
  hint: { en: 'scroll · ↑ ↓ · 1–5', tr: 'kaydır · ↑ ↓ · 1–5' },
  kind: {
    education: { en: 'education', tr: 'eğitim' },
    work: { en: 'work', tr: 'iş' },
  },
  parallel: { en: 'parallel', tr: 'paralel' },
  project: { en: 'project', tr: 'proje' },
  cv: { en: 'CV', tr: 'CV' },
  viewCv: { en: 'View & download CV', tr: 'CV’yi görüntüle / indir' },
  blog: { en: 'Blog', tr: 'Blog' },
  print: { en: 'Print / save as PDF', tr: 'Yazdır / PDF olarak kaydet' },
  back: { en: '← Back to site', tr: '← Siteye dön' },
  boot: {
    renderer: { en: 'initializing renderer', tr: 'renderer başlatılıyor' },
    lattice: { en: 'building lattice', tr: 'ızgara kuruluyor' },
    signal: { en: 'signal locked', tr: 'sinyal kilitlendi' },
  },
  skip: { en: 'Skip to content', tr: 'İçeriğe geç' },
}

export const content = {
  hero: {
    role: { en: 'Full-stack developer', tr: 'Full-stack geliştirici' },
    stack: 'Java · Spring Boot · Vue · React · React Native',
    tagline: {
      en: 'I build web and mobile products end to end — from the database to the last pixel.',
      tr: 'Web ve mobil ürünleri uçtan uca geliştiriyorum — veritabanından son piksele.',
    },
    location: { en: 'Adana, Turkey', tr: 'Adana, Türkiye' },
  },

  // Yolculuk (CV) — eskiden yeniye. track: 0 = ana hat, 1 = paralel kol.
  journey: [
    {
      id: 'm-tfkb',
      kind: 'work',
      years: '2013 — 2014',
      title: { en: 'Intern', tr: 'Stajyer' },
      org: 'Türkiye Finans Katılım Bankası',
      place: 'Adana',
      track: 0,
    },
    {
      id: 'm-mku',
      kind: 'education',
      years: '2014 — 2016',
      title: { en: 'Associate degree, Computer Programming', tr: 'Ön lisans, Bilgisayar Programcılığı' },
      org: { en: 'Mustafa Kemal University', tr: 'Mustafa Kemal Üniversitesi' },
      track: 0,
    },
    {
      id: 'm-selebrum',
      kind: 'work',
      years: '2016',
      title: { en: 'Web development intern', tr: 'Web geliştirme stajyeri' },
      org: 'Selebrum Media',
      place: 'Adana',
      track: 1,
    },
    {
      id: 'm-cu',
      kind: 'education',
      years: '2018 — 2023',
      title: { en: 'BSc, Computer Engineering', tr: 'Lisans, Bilgisayar Mühendisliği' },
      org: { en: 'Çukurova University', tr: 'Çukurova Üniversitesi' },
      place: 'Adana',
      note: {
        en: 'Final project: Your Chat, a real-time chat app (React, Firebase, Ant Design).',
        tr: 'Bitirme projesi: Your Chat, gerçek zamanlı sohbet uygulaması (React, Firebase, Ant Design).',
      },
      track: 0,
    },
    {
      id: 'm-evant',
      kind: 'work',
      years: '2023',
      title: { en: 'Intern', tr: 'Stajyer' },
      org: { en: 'Evant Technology', tr: 'Evant Teknoloji' },
      place: 'Adana',
      note: {
        en: 'Built a CRM application with React, Tailwind CSS and Laravel.',
        tr: 'React, Tailwind CSS ve Laravel ile bir CRM uygulaması geliştirdim.',
      },
      track: 1,
    },
    {
      id: 'm-ind-intern',
      kind: 'work',
      years: '2023',
      title: { en: 'Intern', tr: 'Stajyer' },
      org: { en: 'IND Software Development', tr: 'IND Yazılım Geliştirme' },
      place: { en: 'Istanbul', tr: 'İstanbul' },
      note: {
        en: 'Built Survey Master, a survey app, with React, Tailwind CSS and Laravel.',
        tr: 'React, Tailwind CSS ve Laravel ile anket uygulaması Survey Master’ı geliştirdim.',
      },
      track: 1,
    },
    {
      id: 'm-ind',
      kind: 'work',
      years: { en: 'Nov 2024 — present', tr: 'Kas 2024 — devam ediyor' },
      title: { en: 'Full-stack developer', tr: 'Full-stack geliştirici' },
      org: 'IND Bilişim',
      place: 'Adana',
      note: {
        en: 'Java / Spring Boot and Vue on an enterprise, multi-tenant municipality management platform.',
        tr: 'Kurumsal, çok kiracılı bir belediye yönetim platformunda Java / Spring Boot ve Vue.',
      },
      track: 0,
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
        en: 'This site: Next.js and Three.js on the front, a Go + Redis API with an admin panel behind it, self-hosted on a Mac mini with a GitHub Actions deploy.',
        tr: 'Bu site: önde Next.js ve Three.js, arkada admin paneli olan Go + Redis API; GitHub Actions ile Mac mini üzerinde kendi sunucumda.',
      },
      tech: ['Next.js', 'Three.js', 'Go', 'Redis', 'nginx'],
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
        en: 'Create surveys, share them and collect answers. Built during my internship at IND.',
        tr: 'Anket oluştur, paylaş, cevapları topla. IND stajımda geliştirdim.',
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

  cvSummary: {
    en: 'Full-stack developer working with Java / Spring Boot and Vue on enterprise software, and with React and React Native on my own products. Self-taught at heart: I like owning a product end to end — data model, API, interface and deployment.',
    tr: 'Kurumsal yazılımda Java / Spring Boot ve Vue, kendi ürünlerimde React ve React Native ile çalışan full-stack geliştiriciyim. Kendi kendine öğrenmeyi seven biri olarak bir ürünü uçtan uca sahiplenmeyi severim: veri modeli, API, arayüz ve yayına alma.',
  },

  languages: [{ name: { en: 'Turkish', tr: 'Türkçe' }, level: { en: 'native', tr: 'ana dil' } }, { name: { en: 'English', tr: 'İngilizce' }, level: 'B2' }],

  contact: {
    email: 'serkan.ursavas@icloud.com',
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
  // after: hangi bölümün bitişinde görünsün.
  cameos: [{ id: 'motorcycle', after: 'journey' }],
}

export const sections = ['hero', 'journey', 'projects', 'skills', 'contact']

export const palette = {
  void: '#060708',
  grid: '#3A414A',
  ink: '#E8E6E3',
  muted: '#8B929B',
  line: '#262B31',
  signal: '#5CF2A0',
  live: '#FF4D3D',
}
