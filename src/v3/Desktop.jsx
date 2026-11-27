'use client'

// Ekranın içi: eski bir Linux masaüstü. Her durak terminale yazılan bir komuttur.
// Kaydırınca komut kendiliğinden yazılır; ziyaretçi terminale tıklayıp kendisi de yazabilir.
// Sunucu çıktısında bütün oturum açık durur (arama motorları ve JS'siz okuma için).

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { content, t, ui } from './content'
import { layout } from './layout'
import { LOGO, MOTO } from './ascii'

const stops = layout.stops
const shellIdx = stops.map((s, i) => (s.shell ? i : -1)).filter(i => i >= 0)
const firstShell = shellIdx[0]
const cameoStop = layout.cameos[0]?.stop ?? -1
const indexOf = id => stops.findIndex(s => s.id === id)

const commandsOf = i =>
  i === cameoStop
    ? [
        { cmd: 'sl', out: { type: 'sl' } },
        { cmd: stops[i].cmd, out: stops[i].out },
      ]
    : [{ cmd: stops[i].cmd, out: stops[i].out }]

const cwdAfter = stop =>
  stop.cmd?.startsWith('cd ~/journey') ? '~/journey' : stop.cmd?.startsWith('cd ~/projects') ? '~/projects' : stop.cwd

// ─── Küçük parçalar ──────────────────────────────────────────────
function Prompt({ cwd }) {
  return (
    <>
      <span className="text-[var(--accent)]">serkan@ursavas</span>
      <span className="text-[var(--muted)]">:</span>
      <span className="text-[var(--accent2)]">{cwd}</span>
      <span className="text-[var(--muted)]">$ </span>
    </>
  )
}

function CommandLine({ cwd, cmd, chars, cursor }) {
  const shown = chars == null ? cmd : cmd.slice(0, chars)
  return (
    <p className="whitespace-pre-wrap break-words">
      <Prompt cwd={cwd} />
      <span className="text-[var(--ink)]" aria-hidden={chars != null}>
        {shown}
      </span>
      {chars != null && <span className="sr-only">{cmd}</span>}
      {cursor && <span className="exp-blink text-[var(--accent)]">█</span>}
    </p>
  )
}

function Ls({ items }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-0.5">
      {items.map(item => (
        <li key={item} className={item.endsWith('/') ? 'text-[var(--accent2)]' : 'text-[var(--ink)]'}>
          {item}
        </li>
      ))}
    </ul>
  )
}

function Cat({ m, lang }) {
  return (
    <div className="my-1 border-l border-[var(--line)] pl-4">
      <p className="text-[var(--muted)]">
        # {t(m.years, lang)} · {t(ui.kind[m.kind], lang)}
      </p>
      <h3 className="text-[30px] leading-tight text-[var(--accent)] sm:text-[36px]">{t(m.title, lang)}</h3>
      {m.org && <p className="text-[var(--accent2)]">{t(m.org, lang)}</p>}
      {m.note && <p className="mt-1 max-w-[62ch] text-[var(--soft)]">{t(m.note, lang)}</p>}
      {m.now && (
        <p className="mt-1 text-[var(--accent)]">
          <span className="exp-blink">●</span> {t(ui.live, lang)}
        </p>
      )}
    </div>
  )
}

function Neofetch({ lang }) {
  const n = ui.shell.neofetch
  const rows = [
    [t(n.os, lang), 'OS 3.0'],
    [t(n.role, lang), t(content.hero.role, lang)],
    [t(n.shell, lang), 'zsh'],
    ...content.skills.map(g => [t(g.category, lang), g.items.join(', ')]),
  ]
  return (
    <div className="my-1 flex flex-col gap-x-8 gap-y-3 sm:flex-row">
      <pre className="shrink-0 text-[var(--accent)] leading-[1.05]">{LOGO}</pre>
      <div className="min-w-0">
        <p>
          <span className="text-[var(--accent)]">serkan</span>@<span className="text-[var(--accent)]">ursavas</span>
        </p>
        <p className="text-[var(--muted)]">--------------</p>
        <h2 className="sr-only">{t(ui.sections.skills, lang)}</h2>
        <dl>
          {rows.map(([k, v]) => (
            <div key={k} className="break-words">
              <dt className="inline text-[var(--accent2)]">{k}: </dt>
              <dd className="inline text-[var(--ink)]">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 flex gap-0" aria-hidden="true">
          {['#131A25', '#26313F', '#8794A1', '#C2CAC6', '#E2E8E4', '#7CCFFF', '#3CF27B'].map(c => (
            <span key={c} className="inline-block h-4 w-6" style={{ background: c }} />
          ))}
        </p>
      </div>
    </div>
  )
}

function Output({ out, lang }) {
  switch (out.type) {
    case 'ls':
      return <Ls items={out.items} />
    case 'cat':
      return <Cat m={out.data} lang={lang} />
    case 'open':
      return (
        <p className="text-[var(--soft)]">
          → <span className="text-[var(--ink)]">{out.data.title}</span> {t(ui.shell.opened, lang)}
        </p>
      )
    case 'neofetch':
      return <Neofetch lang={lang} />
    case 'about':
      return (
        <p className="text-[var(--soft)]">
          → <span className="text-[var(--ink)]">about.md</span> {t(ui.shell.opened, lang)}
        </p>
      )
    case 'sl':
      return <p className="text-[var(--muted)]">{t(ui.shell.slOops, lang)}</p>
    case 'help':
      return (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6">
          {t(ui.shell.help, lang).map(([c, d]) => (
            <div key={c} className="contents">
              <dt className="text-[var(--accent)]">{c}</dt>
              <dd className="text-[var(--soft)]">{d}</dd>
            </div>
          ))}
        </dl>
      )
    case 'text':
      return <p className={out.tone === 'muted' ? 'text-[var(--muted)]' : 'text-[var(--soft)]'}>{out.text}</p>
  }
  return null
}

// Proje penceresi
// Masaüstünde açılan pencere çerçevesi (proje README'leri ve about.md)
function AppWindow({ title, inline, wide, children }) {
  return (
    <article
      className={`exp-window exp-step-in flex flex-col border border-[rgba(60,242,123,0.6)] bg-[#0f151e] shadow-[6px_6px_0_rgba(0,0,0,0.35)] ${
        inline
          ? 'my-3'
          : `absolute inset-x-2 bottom-12 max-h-[56svh] sm:inset-x-auto sm:bottom-auto sm:right-[calc(4vw+40px)] sm:top-[16vh] sm:max-h-[70vh] ${
              wide ? 'sm:w-[min(520px,40vw)]' : 'sm:w-[min(430px,34vw)]'
            }`
      }`}
    >
      <header className="exp-crt flex shrink-0 items-center justify-between border-b border-[rgba(60,242,123,0.4)] bg-[rgba(60,242,123,0.1)] px-3 py-1 text-[18px] text-[var(--accent)]">
        <span>{title}</span>
        <span aria-hidden="true" className="flex gap-1.5">
          <i className="block h-2.5 w-2.5 border border-[rgba(60,242,123,0.7)]" />
          <i className="block h-2.5 w-2.5 border border-[rgba(60,242,123,0.7)]" />
          <i className="block h-2.5 w-2.5 bg-[rgba(60,242,123,0.7)]" />
        </span>
      </header>
      <div className={inline ? 'p-5' : 'min-h-0 overflow-y-auto overscroll-contain p-5'}>{children}</div>
    </article>
  )
}

function AboutWindow({ lang, inline }) {
  return (
    <AppWindow title="about.md" inline={inline} wide>
      <h2 className="exp-crt text-[34px] leading-none text-[var(--ink)]">Serkan Ursavaş</h2>
      <p className="exp-mono mt-2 text-[13px] text-[var(--accent)]">{t(content.hero.role, lang)}</p>
      {t(content.about, lang).map(p => (
        <p key={p.slice(0, 24)} className="mt-3 text-[15px] leading-relaxed text-[var(--soft)]">
          {p}
        </p>
      ))}
    </AppWindow>
  )
}

function ProjectWindow({ p, lang, inline }) {
  return (
    <AppWindow title={`${p.slug} — README`} inline={inline}>
        <h3 className="exp-crt text-[34px] leading-none text-[var(--ink)]">{p.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--soft)]">{t(p.blurb, lang)}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.tech.map(x => (
            <li key={x} className="exp-mono border border-[var(--line)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
              {x}
            </li>
          ))}
        </ul>
        {p.links.length > 0 && (
          <ul className="mt-4 flex gap-5 text-[14px]">
            {p.links.map(l => (
              <li key={l.href}>
                <a className="exp-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        )}
    </AppWindow>
  )
}

function FolderIcon({ kind }) {
  if (kind === 'file')
    return (
      <span aria-hidden="true" className="relative block h-9 w-7 border border-[rgba(60,242,123,0.8)] bg-[rgba(60,242,123,0.1)]">
        <span className="absolute left-1.5 right-1.5 top-2 block h-px bg-[rgba(60,242,123,0.7)]" />
        <span className="absolute left-1.5 right-2.5 top-3.5 block h-px bg-[rgba(60,242,123,0.7)]" />
        <span className="absolute left-1.5 right-1.5 top-5 block h-px bg-[rgba(60,242,123,0.7)]" />
      </span>
    )
  return (
    <span aria-hidden="true" className="relative block h-7 w-9 border border-[rgba(124,207,255,0.8)] bg-[rgba(124,207,255,0.15)]">
      <span className="absolute -top-1.5 left-0 block h-1.5 w-4 border border-b-0 border-[rgba(124,207,255,0.8)] bg-[rgba(124,207,255,0.15)]" />
    </span>
  )
}

function Clock() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])
  return <span>{now ? now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span>
}

// Masaüstü arka planında birkaç soluk Matrix sütunu. Yalnızca görünürken ve
// "hareketi azalt" kapalıyken çizilir; saniyede ~20 kare yeter.
const RAIN_GLYPHS = '0123456789ABCDEF<>/=+*#%$&{}[]|:;'
function DesktopRain({ active }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !active) return
    const ctx = canvas.getContext('2d')
    const root = document.querySelector('.exp-root')
    const family = (root && getComputedStyle(root).getPropertyValue('--font-crt').trim()) || 'monospace'
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const size = () => {
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    window.addEventListener('resize', size)
    const W = () => canvas.clientWidth
    const H = () => canvas.clientHeight
    const cols = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random() * H(), v: 40 + Math.random() * 60, glyphs: [] }))
    let raf
    let last = 0
    const tick = now => {
      raf = requestAnimationFrame(tick)
      if (now - last < 50) return
      const dt = (now - last) / 1000
      last = now
      ctx.clearRect(0, 0, W(), H())
      ctx.font = `18px ${family}`
      cols.forEach(c => {
        c.y += c.v * Math.min(dt, 0.1)
        if (c.y > H() + 220) c.y = -20
        for (let k = 0; k < 10; k++) {
          if (!c.glyphs[k] || Math.random() < 0.04) c.glyphs[k] = RAIN_GLYPHS[(Math.random() * RAIN_GLYPHS.length) | 0]
          ctx.fillStyle = k === 0 ? 'rgba(157,255,191,0.28)' : `rgba(60,242,123,${0.12 - k * 0.011})`
          ctx.fillText(c.glyphs[k], c.x * W(), c.y - k * 20)
        }
      })
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [active])
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
}

function Moto({ onDone }) {
  return (
    <pre aria-hidden="true" className="exp-moto pointer-events-none absolute bottom-16 left-0 z-10 text-[13px] leading-[1.05] text-[var(--ink)] sm:text-[16px]" onAnimationEnd={onDone}>
      {MOTO}
    </pre>
  )
}

// ─── Masaüstü ────────────────────────────────────────────────────
export default function Desktop({ lang, active, mode, reduced, goTo, visible }) {
  const is3d = mode === '3d'
  const [mounted, setMounted] = useState(false)
  const [play, setPlay] = useState({ stop: -1 })
  const [log, setLog] = useState([])
  const [moto, setMoto] = useState(0)
  const [input, setInput] = useState('')
  const prevActive = useRef(active)
  const body = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => setMounted(true), [])

  // Etkin durak değişince: ileri gidiliyorsa komutu harf harf yaz, değilse hemen göster.
  useEffect(() => {
    const prev = prevActive.current
    prevActive.current = active
    setLog([])
    if (!is3d || !stops[active]?.shell || active <= prev || reduced) {
      setPlay({ stop: -1 })
      return
    }
    const cmds = commandsOf(active)
    let cancelled = false
    const timers = []
    const wait = ms => new Promise(r => timers.push(setTimeout(r, ms)))
    ;(async () => {
      setPlay({ stop: active, cmd: 0, chars: 0, out: false })
      await wait(prev < firstShell ? 750 : 160)
      for (let c = 0; c < cmds.length; c++) {
        for (let ch = 1; ch <= cmds[c].cmd.length; ch++) {
          if (cancelled) return
          setPlay({ stop: active, cmd: c, chars: ch, out: false })
          await wait(30)
        }
        await wait(140)
        if (cancelled) return
        setPlay({ stop: active, cmd: c, chars: null, out: true })
        if (cmds[c].out.type === 'sl') {
          setMoto(m => m + 1)
          await wait(1900)
        } else await wait(100)
      }
      if (!cancelled) setPlay({ stop: -1 })
    })()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [active, is3d, reduced])

  // Hangi adımlar görünür: sunucu çıktısında ve 2D'de hepsi (okunabilir tam oturum);
  // 3D'de komutlar birikmez — yalnızca etkin adım, temiz bir ekranda.
  const visibleSteps = !mounted || !is3d ? shellIdx : stops[active]?.shell ? [active] : []
  const current = stops[active]
  const typing = play.stop !== -1

  useLayoutEffect(() => {
    if (body.current && is3d) body.current.scrollTop = body.current.scrollHeight
  })

  const run = raw => {
    const line = raw.trim()
    const [cmd, ...args] = line.split(/\s+/)
    const arg = args.join(' ').replace(/\/$/, '')
    const cwd = cwdAfter(current?.shell ? current : stops[firstShell])
    const say = out => setLog(l => [...l, { cwd, cmd: line, out }])
    const go = id => goTo(indexOf(id))
    if (!line) return say(null)
    switch (cmd) {
      case 'help':
        return say({ type: 'help' })
      case 'clear':
        return setLog([])
      case 'whoami':
        return say({ type: 'text', text: `Serkan Ursavaş — ${t(content.hero.role, lang)}` })
      case 'ls':
        if (cwd === '~/journey') return say({ type: 'ls', items: content.journey.map(m => m.file) })
        if (cwd === '~/projects') return say({ type: 'ls', items: content.projects.map(p => `${p.slug}/`) })
        return say({ type: 'ls', items: ['about.md', 'journey/', 'projects/', 'contact.sh'] })
      case 'cd':
        if (/journey/.test(arg)) return go('sh-journey')
        if (/projects/.test(arg)) return go('projects')
        return say(null)
      case 'cat': {
        if (arg === 'about.md' || arg === 'about') return go('sh-about')
        const m = content.journey.find(x => x.file === arg || x.file.startsWith(arg))
        return m ? go(m.id) : say({ type: 'text', tone: 'muted', text: `cat: ${arg || '?'}: No such file` })
      }
      case 'open': {
        const p = content.projects.find(x => x.slug === arg || x.title.toLowerCase() === arg.toLowerCase())
        return p ? go(p.id) : say({ type: 'text', tone: 'muted', text: `open: ${arg || '?'}: not found — ls ~/projects` })
      }
      case 'neofetch':
        return go('skills')
      case 'sl':
        setMoto(m => m + 1)
        return say({ type: 'sl' })
      case 'contact':
      case './contact.sh':
      case 'exit':
        return go('contact')
      default:
        return say({ type: 'text', tone: 'muted', text: `${cmd}: ${t(ui.shell.notFound, lang)} — ${t(ui.shell.tryHelp, lang)}` })
    }
  }

  const blocks = visibleSteps.map(i => {
      const cmds = commandsOf(i)
      const live = play.stop === i
      return (
        <div key={i} className={is3d ? 'exp-step-in mb-3' : 'mb-3'}>
          {cmds.map((c, k) => {
            if (live && k > play.cmd) return null
            const typingThis = live && k === play.cmd && !play.out
            const showOut = !live || k < play.cmd || play.out
            return (
              <div key={k}>
                <CommandLine cwd={stops[i].cwd} cmd={c.cmd} chars={typingThis ? play.chars : null} cursor={typingThis} />
                {showOut && <Output out={c.out} lang={lang} />}
                {!is3d && c.out.type === 'open' && <ProjectWindow p={c.out.data} lang={lang} inline />}
                {!is3d && c.out.type === 'about' && <AboutWindow lang={lang} inline />}
              </div>
            )
          })}
        </div>
      )
    })

  const outputShown = play.stop !== active || play.out
  const windowProject = is3d && current?.out?.type === 'open' && outputShown ? current.out.data : null
  const windowAbout = is3d && current?.out?.type === 'about' && outputShown
  const icons = [
    { label: 'about.md', kind: 'file', to: 'sh-about' },
    { label: 'journey/', kind: 'folder', to: 'sh-journey' },
    { label: 'projects/', kind: 'folder', to: 'projects' },
    { label: 'neofetch', kind: 'file', to: 'skills' },
    { label: 'contact.sh', kind: 'file', to: 'contact' },
  ]

  const terminal = (
    <section
      aria-label="Terminal"
      className={`exp-window flex flex-col border border-[rgba(60,242,123,0.6)] bg-[#0d1219]/95 shadow-[8px_8px_0_rgba(0,0,0,0.35)] ${
        is3d ? 'absolute inset-x-2 bottom-12 top-14 sm:inset-x-auto sm:bottom-14 sm:left-[max(140px,11vw)] sm:top-20 sm:w-[min(780px,56vw)]' : 'mx-auto max-w-3xl'
      }`}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <header className="exp-crt flex items-center justify-between border-b border-[rgba(60,242,123,0.4)] bg-[rgba(60,242,123,0.1)] px-3 py-1 text-[18px] text-[var(--accent)]">
        <span>xterm — serkan@ursavas: {cwdAfter(current?.shell ? current : stops[firstShell])}</span>
        <span aria-hidden="true" className="flex gap-1.5">
          <i className="block h-2.5 w-2.5 border border-[rgba(60,242,123,0.7)]" />
          <i className="block h-2.5 w-2.5 border border-[rgba(60,242,123,0.7)]" />
          <i className="block h-2.5 w-2.5 bg-[rgba(60,242,123,0.7)]" />
        </span>
      </header>
      <div ref={body} className={`exp-crt crt-glow px-4 py-3 text-[19px] leading-[1.3] text-[var(--ink)] sm:text-[21px] ${is3d ? 'min-h-0 flex-1 overflow-hidden' : ''}`}>
        <p className="text-[var(--muted)]">
          OS 3.0 — tty1{is3d && ` · ${t(ui.shell.clickHint, lang)}`}
        </p>
        <div className="h-2" />
        {blocks}
        {log.map((l, i) => (
          <div key={`u${i}`} className="mb-2">
            <CommandLine cwd={l.cwd} cmd={l.cmd} />
            {l.out && <Output out={l.out} lang={lang} />}
          </div>
        ))}
        {is3d && current?.shell && !typing && (
          <form
            className="flex"
            onSubmit={e => {
              e.preventDefault()
              run(input)
              setInput('')
            }}
          >
            <label htmlFor="exp-shell-input" className="shrink-0">
              <Prompt cwd={cwdAfter(current)} />
            </label>
            <input
              ref={inputRef}
              id="exp-shell-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-[var(--ink)] caret-[var(--accent)] outline-none focus-visible:outline-none"
            />
          </form>
        )}
      </div>
    </section>
  )

  if (!is3d) {
    return (
      <div className="exp-desktop px-4 py-6">
        {terminal}
      </div>
    )
  }

  return (
    <div
      aria-hidden={!visible}
      className={`exp-desktop crt-screen fixed inset-0 z-[15] ${visible ? 'is-on visible opacity-100' : 'is-off invisible opacity-0'}`}
    >
      <DesktopRain active={visible && !reduced} />
      {/* İçerik görünür alanda kalır: iOS'ta alttaki adres çubuğunun altına girmez */}
      <div className="exp-safe">
        {/* Masaüstü simgeleri */}
        <nav aria-label="Desktop" className="exp-crt absolute left-6 top-24 hidden flex-col gap-6 text-[18px] text-[var(--ink)] sm:flex">
          {icons.map(ic => (
            <button key={ic.label} type="button" onClick={() => goTo(indexOf(ic.to))} className="group flex w-24 flex-col items-center gap-1.5 text-center">
              <FolderIcon kind={ic.kind} />
              <span className="px-1 group-hover:bg-[var(--accent)] group-hover:text-[var(--bg)]">{ic.label}</span>
            </button>
          ))}
        </nav>

        {terminal}
        {windowProject && <ProjectWindow key={windowProject.id} p={windowProject} lang={lang} />}
        {windowAbout && <AboutWindow lang={lang} />}
        {moto > 0 && !reduced && <Moto key={moto} onDone={() => undefined} />}

        {/* Alt panel */}
        <footer className="exp-crt absolute inset-x-0 bottom-0 flex h-9 items-center justify-between border-t border-[rgba(60,242,123,0.4)] bg-[#0d1219] px-3 text-[18px] text-[var(--accent)]">
          <span className="flex items-center gap-3">
            <span className="bg-[var(--accent)] px-2 text-[var(--bg)]">OS</span>
            <span className="hidden text-[var(--muted)] sm:inline">[ xterm ]</span>
            {windowProject && <span className="hidden text-[var(--muted)] sm:inline">[ {windowProject.slug} ]</span>}
            {windowAbout && <span className="hidden text-[var(--muted)] sm:inline">[ about.md ]</span>}
          </span>
          <Clock />
        </footer>
      </div>
    </div>
  )
}
