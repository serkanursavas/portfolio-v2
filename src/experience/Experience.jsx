'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { content, palette, sections, t, ui } from './content'
import { layout, sectionStartIndex } from './layout'
import { scrollStore } from './scrollStore'
import { homePath, otherLang, rememberLang, savedLang } from './paths'
import { fontVars } from './fonts'
import Scramble from './Scramble'
import Desktop from './Desktop'
import { useAnalytics } from '@/hooks/useAnalytics'

// three.js yalnızca istemcide ve ayrı bir parça olarak yüklenir.
const Scene = dynamic(() => import('./Scene'), { ssr: false })

const stops = layout.stops

const cssVars = {
  '--bg': palette.bg,
  '--surface': palette.surface,
  '--line': palette.line,
  '--ink': palette.ink,
  '--soft': palette.soft,
  '--muted': palette.muted,
  '--accent': palette.accent,
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function isWeakDevice() {
  const cores = navigator.hardwareConcurrency
  const mem = navigator.deviceMemory
  return (cores && cores <= 2) || (mem && mem <= 2)
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return reduced
}

const pad = n => String(n).padStart(2, '0')
const meta = 'exp-mono text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]'

// ─── Paneller ────────────────────────────────────────────────────
const PANEL_POS = {
  left: 'sm:left-[6vw] sm:right-auto sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2',
  right: 'sm:right-[8vw] sm:left-auto sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2',
  center: 'sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:bottom-[6vh]',
}

function Tags({ items }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5">
      {items.map(item => (
        <li key={item} className="exp-mono border border-[var(--line)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
          {item}
        </li>
      ))}
    </ul>
  )
}

// E-posta sayfada düz metin olarak durmaz; tıklayınca birleştirilip kopyalanır.
function EmailButton({ lang }) {
  const [address, setAddress] = useState(null)
  const [copied, setCopied] = useState(false)
  const onClick = async () => {
    const a = `${content.contact.email.user}@${content.contact.email.domain}`
    setAddress(a)
    try {
      await navigator.clipboard.writeText(a)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Pano izni yoksa adres görünür hâle gelir; kullanıcı kendisi seçebilir.
    }
  }
  return (
    <div className="mt-5">
      <button type="button" onClick={onClick} className="exp-mono border border-[var(--accent)] px-4 py-2 text-[13px] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--bg)]">
        {copied ? `✓ ${t(ui.copied, lang)}` : t(ui.copyEmail, lang)}
      </button>
      {address && (
        <a className="exp-link mt-3 block select-all break-all text-[18px] text-[var(--ink)]" href={`mailto:${address}`}>
          {address}
        </a>
      )}
    </div>
  )
}

function PanelBody({ stop, lang, live, reduced }) {
  const sectionNo = pad(sections.indexOf(stop.section) + 1)

  switch (stop.kind) {
    case 'hero':
      return (
        <>
          <p className={meta}>
            <span className="text-[var(--accent)]">●</span> {t(content.hero.location, lang)}
          </p>
          <Scramble as="h1" text="Serkan Ursavaş" play={live} reduced={reduced} className="mt-4 text-[44px] font-medium leading-[1.02] tracking-[-0.03em] sm:text-[68px]" />
          <p className="exp-mono mt-4 text-[15px] text-[var(--accent)]">{t(content.hero.role, lang)}</p>
          <p className="mt-5 max-w-[30ch] text-[17px] leading-relaxed text-[var(--soft)]">{t(content.hero.tagline, lang)}</p>
          <p className={`mt-6 ${meta}`}>{content.hero.stack}</p>
          <p className={`mt-10 ${meta} hidden sm:block`}>{t(ui.hint, lang)}</p>
        </>
      )

    case 'intro':
      return (
        <>
          <p className="exp-mono text-[13px] text-[var(--accent)]">{sectionNo}</p>
          <Scramble as="h2" text={t(ui.sections[stop.section], lang)} play={live} reduced={reduced} className="mt-2 text-[40px] font-medium leading-none tracking-[-0.02em] sm:text-[52px]" />
          <p className="mt-4 text-[15px] text-[var(--muted)]">{t(ui.intro[stop.section], lang)}</p>
        </>
      )

    case 'milestone': {
      const m = stop.data
      return (
        <>
          <p className={meta}>
            {t(m.years, lang)} · {t(ui.kind[m.kind], lang)}
          </p>
          <Scramble as="h3" text={t(m.title, lang)} play={live} reduced={reduced} className="mt-3 text-[24px] font-medium leading-tight tracking-[-0.01em]" />
          {m.org && <p className="mt-1 text-[15px] text-[var(--soft)]">{t(m.org, lang)}</p>}
          {m.note && <p className="mt-4 text-[14px] leading-relaxed text-[var(--muted)]">{t(m.note, lang)}</p>}
          {m.now && (
            <p className="exp-mono mt-4 text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
              <span className="exp-blink">●</span> {t(ui.live, lang)}
            </p>
          )}
        </>
      )
    }

    case 'project': {
      const p = stop.data
      const i = content.projects.findIndex(x => x.id === p.id)
      return (
        <>
          <p className={meta}>
            {t(ui.project, lang)} {pad(i + 1)} / {pad(content.projects.length)}
          </p>
          <Scramble as="h3" text={p.title} play={live} reduced={reduced} className="mt-3 text-[28px] font-medium leading-tight tracking-[-0.02em]" />
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--soft)]">{t(p.blurb, lang)}</p>
          <Tags items={p.tech} />
          {p.links.length > 0 && (
            <ul className="mt-5 flex gap-5 text-[14px]">
              {p.links.map(l => (
                <li key={l.href}>
                  <a className="exp-link" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )
    }

    case 'skills':
      return (
        <>
          <p className="exp-mono text-[13px] text-[var(--accent)]">{sectionNo}</p>
          <Scramble as="h2" text={t(ui.sections.skills, lang)} play={live} reduced={reduced} className="mt-1 text-[32px] font-medium tracking-[-0.02em]" />
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            {content.skills.map(g => (
              <div key={g.category.en}>
                <p className={meta}>{t(g.category, lang)}</p>
                <ul className="mt-2 space-y-0.5 text-[14px] text-[var(--soft)]">
                  {g.items.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )

    case 'contact':
      return (
        <>
          <p className="exp-mono text-[13px] text-[var(--accent)]">{sectionNo}</p>
          <Scramble as="h2" text={t(ui.sections.contact, lang)} play={live} reduced={reduced} className="mt-1 text-[32px] font-medium tracking-[-0.02em]" />
          <p className="mt-2 text-[15px] text-[var(--muted)]">{t(content.contact.line, lang)}</p>
          <EmailButton lang={lang} />
          <ul className="mt-5 flex flex-wrap items-center gap-5 text-[14px]">
            {content.contact.links.map(l => (
              <li key={l.href}>
                <a className="exp-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <p className={`mt-8 ${meta}`}>© {new Date().getFullYear()} Serkan Ursavaş</p>
        </>
      )
  }
  return null
}

function Panel({ stop, lang, active, mode, reduced, ready }) {
  if (stop.shell) return null
  // Şifre çözülme yalnızca 3D'de, sahne hazır ve panel etkinken oynar.
  const live = mode === '3d' && active && ready
  const isHero = stop.kind === 'hero'
  const pos =
    mode === '2d'
      ? 'relative mx-auto max-w-2xl px-5'
      : `absolute inset-x-4 bottom-5 max-h-[58vh] overflow-y-auto sm:max-h-none sm:overflow-visible sm:inset-x-auto ${
          stop.kind === 'skills' ? 'sm:w-[min(760px,86vw)]' : isHero ? 'sm:w-[min(600px,46vw)]' : 'sm:w-[min(440px,40vw)]'
        } ${PANEL_POS[stop.panel]}`
  const box = isHero ? 'p-1' : 'border border-[var(--line)] bg-[rgba(19,26,37,0.78)] p-6 backdrop-blur-md'
  const fade = mode === '2d' ? '' : `transition-opacity ${active ? 'opacity-100 duration-500 delay-300' : 'opacity-0 duration-200'}`

  return (
    <div className={`${pos} ${box} ${fade}`}>
      <PanelBody stop={stop} lang={lang} live={live} reduced={reduced} />
    </div>
  )
}

// ─── Yükleme ekranı: eski bilgisayar açılıyor ────────────────────
function Boot({ lang, ready, reduced }) {
  const [stage, setStage] = useState(0)
  const [gone, setGone] = useState(false)
  const [minTime, setMinTime] = useState(false)

  useEffect(() => {
    const a = setTimeout(() => setStage(1), 250)
    const b = setTimeout(() => setMinTime(true), reduced ? 200 : 900)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [reduced])

  const done = ready && minTime
  useEffect(() => {
    if (!done) return
    const id = setTimeout(() => setGone(true), 700)
    return () => clearTimeout(id)
  }, [done])

  if (gone) return null
  const line = (show, label, ok) =>
    show && (
      <p>
        <span className="text-[var(--muted)]">{'>'}</span> {label}
        {ok && <span className="text-[var(--accent)]"> OK</span>}
      </p>
    )

  return (
    <div
      aria-hidden="true"
      className={`exp-crt fixed inset-0 z-50 flex items-end bg-[var(--bg)] p-6 text-[22px] uppercase leading-7 text-[var(--accent)] transition-opacity duration-700 sm:p-10 ${done ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <div>
        {line(true, t(ui.boot.renderer, lang), stage >= 1)}
        {line(stage >= 1, t(ui.boot.lattice, lang), ready)}
        {line(ready, t(ui.boot.signal, lang), false)}
        {!ready && <span className="exp-blink">█</span>}
      </div>
    </div>
  )
}

// ─── Sayfa ───────────────────────────────────────────────────────
export default function Experience({ lang = 'en' }) {
  const router = useRouter()
  const reduced = usePrefersReducedMotion()
  const [mode, setMode] = useState('3d')
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const { trackPageVisit } = useAnalytics()

  useEffect(() => {
    document.documentElement.lang = lang
    if (lang === 'en' && savedLang() === 'tr') {
      router.replace(homePath('tr'))
      return
    }
    const force2d = new URLSearchParams(window.location.search).has('2d')
    if (force2d || !hasWebGL() || isWeakDevice()) setMode('2d')
    trackPageVisit(homePath(lang))
  }, [lang, router, trackPageVisit])

  // Scroll → hedef durak (yalnızca 3D'de)
  useEffect(() => {
    if (mode !== '3d') return
    const onScroll = () => {
      const raw = Math.min(stops.length - 1, Math.max(0, window.scrollY / window.innerHeight))
      // Scroll yarı yolu geçince hedef değişir; kamera kendi süresiyle ışınlanır.
      const idx = Math.round(raw)
      scrollStore.target = idx
      // Terminal adımlarında 3D duraklatılır; kamera konumu hedefle eş tutulur ki
      // masaya dönüş tek adımlık bir hareket olsun.
      if (stops[idx].shell) scrollStore.cam = idx
      if (idx !== activeRef.current) {
        activeRef.current = idx
        setActive(idx)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [mode])

  const goTo = useCallback(
    idx => {
      const i = Math.min(stops.length - 1, Math.max(0, idx))
      document.getElementById(stops[i].id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    },
    [reduced]
  )

  // Klavye: 1–5 bölümler; 3D'de ↑↓ / PageUp/PageDown / j k duraklar
  useEffect(() => {
    const onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const n = Number(e.key)
      if (n >= 1 && n <= sections.length) {
        e.preventDefault()
        goTo(sectionStartIndex[sections[n - 1]])
        return
      }
      if (mode !== '3d') return
      if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) {
        e.preventDefault()
        goTo(activeRef.current + 1)
      } else if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) {
        e.preventDefault()
        goTo(activeRef.current - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo, mode])

  const is3d = mode === '3d'
  const activeSection = stops[active].section
  const onShell = is3d && !!stops[active].shell

  // Masaüstü ekranı kapladıktan sonra 3D çizimi durdur; çıkarken hemen başlat.
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!onShell) {
      setPaused(false)
      return
    }
    const id = setTimeout(() => setPaused(true), 650)
    return () => clearTimeout(id)
  }, [onShell])
  const other = otherLang(lang)
  const onReady = useCallback(() => setReady(true), [])

  return (
    <div className={`exp-root ${is3d ? 'is-3d' : 'is-2d'} ${fontVars} relative min-h-screen bg-[var(--bg)] text-[var(--ink)]`} style={cssVars}>
      <a href="#content" className="exp-mono sr-only z-50 bg-[var(--accent)] px-3 py-2 text-[var(--bg)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t(ui.skip, lang)}
      </a>

      {is3d && (
        <>
          <div className="fixed inset-0" aria-hidden="true">
            <Scene lang={lang} reduced={reduced} onReady={onReady} paused={paused} />
          </div>
          <Desktop lang={lang} active={active} mode={mode} reduced={reduced} goTo={goTo} visible={onShell} />
          <Boot lang={lang} ready={ready} reduced={reduced} />
        </>
      )}

      <header className="exp-mono fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 text-[12px] sm:px-6">
        <button type="button" onClick={() => goTo(0)} className="tracking-[0.2em] text-[var(--ink)] hover:text-[var(--accent)]">
          S—U{is3d && <span className="ml-3 hidden text-[var(--muted)] sm:inline">[{pad(active + 1)}/{stops.length}]</span>}
        </button>
        <nav aria-label="Site" className="flex items-center gap-5 text-[var(--muted)]">
          <Link href="/blog/" className="hover:text-[var(--ink)]">
            {t(ui.blog, lang)}
          </Link>
          <Link
            href={`${homePath(other)}${is3d ? `#${stops[active].id}` : ''}`}
            onClick={() => rememberLang(other)}
            hrefLang={other}
            className="border border-[var(--line)] px-2 py-1 uppercase hover:border-[var(--accent)] hover:text-[var(--ink)]"
          >
            <span className={lang === 'en' ? 'text-[var(--ink)]' : ''}>en</span>
            <span className="px-1">/</span>
            <span className={lang === 'tr' ? 'text-[var(--ink)]' : ''}>tr</span>
          </Link>
        </nav>
      </header>

      {is3d && (
        <nav aria-label={t(ui.sections.journey, lang)} className="exp-mono fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 sm:block">
          <ol className="space-y-3 text-[11px]">
            {sections.map(s => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => goTo(sectionStartIndex[s])}
                  aria-current={activeSection === s ? 'true' : undefined}
                  className={`flex w-full items-center justify-end gap-2 ${activeSection === s ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}
                >
                  <span>{t(ui.sections[s], lang)}</span>
                  <span className={`inline-block h-px transition-all ${activeSection === s ? 'w-6 bg-[var(--accent)]' : 'w-3 bg-[var(--line)]'}`} />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <main id="content" className={`relative z-10 ${is3d ? '' : 'space-y-20 pb-24 pt-24'}`}>
        {stops.map((stop, i) => {
          // 2D'de terminal adımları tek bir düz terminal olarak, açılış durağının hemen ardından gösterilir.
          if (!is3d && stop.shell) return null
          return (
            <section key={stop.id} id={stop.id} className={is3d ? 'exp-stop relative h-screen' : 'relative scroll-mt-20'}>
              <Panel stop={stop} lang={lang} active={i === active} mode={mode} reduced={reduced} ready={ready} />
              {!is3d && stop.id === 'journey' && <Desktop lang={lang} active={active} mode={mode} reduced={reduced} goTo={goTo} visible />}
            </section>
          )
        })}
      </main>
    </div>
  )
}
