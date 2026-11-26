'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { content, sections } from './content'
import { layout, sectionStartIndex } from './layout'
import { scrollStore } from './scrollStore'
import { useAnalytics } from '@/hooks/useAnalytics'

// three.js yalnızca istemcide ve ayrı bir parça olarak yüklenir.
const Scene = dynamic(() => import('./Scene'), { ssr: false })

const stops = layout.stops

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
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

// Panel konumu: mobilde hep altta; masaüstünde duraktaki "panel" değerine göre.
const PANEL_CLASS = {
  left: 'sm:left-[6vw] sm:right-auto sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2',
  right: 'sm:right-[6vw] sm:left-auto sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2',
  center: 'sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:bottom-[8vh]',
}

function Panel({ stop }) {
  const base =
    'absolute inset-x-4 bottom-6 sm:inset-x-auto sm:w-[min(420px,40vw)] border border-[#262B31] bg-[#060708]/75 backdrop-blur-sm p-5 text-[#E8E6E3] font-mono'
  const meta = 'text-xs tracking-widest uppercase text-[#8B929B]'

  let body = null
  switch (stop.kind) {
    case 'hero':
      body = (
        <>
          <h1 className="text-3xl sm:text-4xl font-medium">{content.hero.name}</h1>
          <p className="mt-2 text-[#5CF2A0]">{content.hero.role}</p>
          <p className={`mt-4 ${meta}`}>{content.hero.line}</p>
          <p className={`mt-6 ${meta}`}>scroll ↓ · keys 1–5 · ↑↓</p>
        </>
      )
      break
    case 'intro':
      body = (
        <>
          <p className={meta}>section</p>
          <h2 className="mt-1 text-2xl">{sections.find(s => s.id === stop.section).label}</h2>
        </>
      )
      break
    case 'milestone':
      body = (
        <>
          <p className={meta}>
            {stop.data.years}
            {stop.data.track === 1 && ' · parallel'}
          </p>
          <h3 className="mt-1 text-xl">{stop.data.title}</h3>
          <p className="mt-2 text-sm text-[#8B929B]">{stop.data.place}</p>
        </>
      )
      break
    case 'project':
      body = (
        <>
          <p className={meta}>project</p>
          <h3 className="mt-1 text-xl">{stop.data.title}</h3>
          <p className="mt-2 text-sm text-[#8B929B]">{stop.data.blurb}</p>
        </>
      )
      break
    case 'skills':
      body = (
        <>
          <h2 className="text-2xl">Skills</h2>
          <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
            {content.skills.map(g => (
              <div key={g.category}>
                <p className={meta}>{g.category}</p>
                <ul className="mt-1 space-y-0.5 text-[#8B929B]">
                  {g.items.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )
      break
    case 'contact':
      body = (
        <>
          <h2 className="text-2xl">Contact</h2>
          <a className="mt-3 block text-[#5CF2A0] hover:underline" href={`mailto:${content.contact.email}`}>
            {content.contact.email}
          </a>
          <ul className="mt-3 flex gap-4 text-sm">
            {content.contact.links.map(l => (
              <li key={l.href}>
                <a className="hover:text-[#5CF2A0]" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <p className={`mt-4 ${meta}`}>© {new Date().getFullYear()}</p>
        </>
      )
      break
  }

  return <div className={`${base} ${PANEL_CLASS[stop.panel]}`}>{body}</div>
}

export default function Experience() {
  const reduced = usePrefersReducedMotion()
  const [webgl, setWebgl] = useState(false)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const { trackPageVisit } = useAnalytics()

  useEffect(() => {
    setWebgl(hasWebGL())
    trackPageVisit('/')
  }, [trackPageVisit])

  // Scroll → durak konumu
  useEffect(() => {
    const onScroll = () => {
      const h = window.innerHeight
      const raw = Math.min(stops.length - 1, Math.max(0, window.scrollY / h))
      // Scroll yarı yolu geçince hedef değişir; kamera kendi süresiyle ışınlanır.
      const idx = Math.round(raw)
      scrollStore.target = idx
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
  }, [])

  const goTo = useCallback(
    idx => {
      const i = Math.min(stops.length - 1, Math.max(0, idx))
      window.scrollTo({ top: i * window.innerHeight, behavior: reduced ? 'auto' : 'smooth' })
    },
    [reduced]
  )

  // Klavye: 1–5 bölümler, ↑↓ / PageUp/PageDown / j k duraklar
  useEffect(() => {
    const onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const n = Number(e.key)
      if (n >= 1 && n <= sections.length) {
        e.preventDefault()
        goTo(sectionStartIndex[sections[n - 1].id])
      } else if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) {
        e.preventDefault()
        goTo(activeRef.current + 1)
      } else if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) {
        e.preventDefault()
        goTo(activeRef.current - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo])

  const activeSection = stops[active].section

  return (
    <div className="exp-root relative bg-[#060708] text-[#E8E6E3]">
      {webgl && (
        <div className="fixed inset-0" aria-hidden="true">
          <Scene reduced={reduced} />
        </div>
      )}

      <nav aria-label="Sections" className="fixed right-4 top-1/2 -translate-y-1/2 z-20 hidden sm:block font-mono">
        <ol className="space-y-3 text-xs">
          {sections.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(sectionStartIndex[s.id])}
                aria-current={activeSection === s.id ? 'true' : undefined}
                className={`flex items-center gap-2 ${activeSection === s.id ? 'text-[#5CF2A0]' : 'text-[#8B929B] hover:text-[#E8E6E3]'}`}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {/* Greybox HUD: hangi duraktayız */}
      <div className="fixed left-4 top-4 z-20 font-mono text-[11px] text-[#8B929B] pointer-events-none">
        [{String(active + 1).padStart(2, '0')}/{stops.length}] {stops[active].id}
      </div>

      <main className="relative z-10">
        {stops.map(stop => (
          <section key={stop.id} id={stop.id} className="exp-stop relative h-screen">
            <Panel stop={stop} />
          </section>
        ))}
      </main>
    </div>
  )
}
