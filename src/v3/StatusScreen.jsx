import Link from 'next/link'
import { palette } from './content'
import { fontVars } from './fonts'

// 404 ve hata sayfaları için terminal görünümlü sade ekran.
export default function StatusScreen({ code, command, lines, children }) {
  const vars = { '--accent': palette.accent, '--accent2': palette.accent2, '--ink': palette.ink, '--muted': palette.muted }
  return (
    <main className={`exp-root ${fontVars} grid min-h-screen place-items-center bg-[#131A25] px-5 py-16 text-[#E2E8E4]`} style={vars}>
      <div className="exp-crt crt-glow w-full max-w-xl text-[22px] leading-[1.35]">
        <p>
          <span className="text-[var(--accent)]">serkan@ursavas</span>
          <span className="text-[var(--muted)]">:</span>
          <span className="text-[var(--accent2)]">~</span>
          <span className="text-[var(--muted)]">$ </span>
          {command}
        </p>
        {lines.map(l => (
          <p key={l} className="text-[var(--muted)]">
            {l}
          </p>
        ))}
        <p className="mt-6 text-[96px] leading-none text-[var(--accent)]">{code}</p>
        <div className="mt-8 flex flex-wrap gap-4 text-[20px]">
          <Link href="/" className="border border-[var(--accent)] px-4 py-1 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#131A25]">
            cd ~ · home
          </Link>
          {children}
        </div>
      </div>
    </main>
  )
}
