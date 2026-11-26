import Link from 'next/link'
import { content, site, t, ui } from './content'
import { cvPath, homePath, otherLang } from './paths'
import { fontVars } from './fonts'
import PrintButton from './PrintButton'

const L = {
  experience: { en: 'Experience', tr: 'Deneyim' },
  education: { en: 'Education', tr: 'Eğitim' },
  projects: { en: 'Projects', tr: 'Projeler' },
  skills: { en: 'Skills', tr: 'Yetenekler' },
  languages: { en: 'Languages', tr: 'Diller' },
  profile: { en: 'Profile', tr: 'Profil' },
}

function Section({ title, children }) {
  return (
    <section className="mt-9 break-inside-avoid-page">
      <h2 className="exp-mono border-b border-[#D9DCE0] pb-1.5 text-[11px] uppercase tracking-[0.2em] text-[#5B6470]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Entry({ m, lang }) {
  const place = t(m.place, lang)
  return (
    <div className="mt-4 grid grid-cols-[1fr_auto] gap-x-6 break-inside-avoid first:mt-0">
      <div>
        <h3 className="text-[15px] font-medium text-[#111418]">
          {t(m.title, lang)} <span className="font-normal text-[#5B6470]">· {t(m.org, lang)}</span>
        </h3>
        {m.note && <p className="mt-1 text-[13px] leading-relaxed text-[#3A414A]">{t(m.note, lang)}</p>}
      </div>
      <p className="exp-mono whitespace-nowrap text-right text-[12px] text-[#5B6470]">
        {t(m.years, lang)}
        {place && <span className="block">{place}</span>}
      </p>
    </div>
  )
}

export default function CvPage({ lang = 'en' }) {
  const newestFirst = [...content.journey].reverse()
  const work = newestFirst.filter(m => m.kind === 'work')
  const education = newestFirst.filter(m => m.kind === 'education')
  const other = otherLang(lang)

  return (
    <div lang={lang} className={`cv-root ${fontVars} min-h-screen bg-[#F4F5F6] text-[#111418] print:bg-white`}>
      <div className="exp-mono mx-auto flex max-w-[820px] items-center justify-between px-5 py-5 text-[12px] text-[#5B6470] print:hidden">
        <Link href={homePath(lang)} className="hover:text-[#111418]">
          {t(ui.back, lang)}
        </Link>
        <div className="flex items-center gap-4">
          <Link href={cvPath(other)} hrefLang={other} className="uppercase hover:text-[#111418]">
            {other}
          </Link>
          <PrintButton label={t(ui.print, lang)} />
        </div>
      </div>

      <article className="mx-auto max-w-[820px] bg-white px-6 py-10 shadow-[0_1px_0_#D9DCE0] sm:px-12 print:max-w-none print:px-0 print:py-0 print:shadow-none">
        <header>
          <h1 className="text-[34px] font-medium leading-none tracking-[-0.02em]">{site.name}</h1>
          <p className="exp-mono mt-3 text-[13px] text-[#0B7D4F]">{t(content.hero.role, lang)}</p>
          <p className="exp-mono mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#5B6470]">
            <span>{t(content.hero.location, lang)}</span>
            <a href={`mailto:${content.contact.email}`} className="hover:text-[#111418]">
              {content.contact.email}
            </a>
            <a href={site.url} className="hover:text-[#111418]">
              serkanursavas.me
            </a>
            {content.contact.links.map(l => (
              <a key={l.href} href={l.href} className="hover:text-[#111418]">
                {l.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}
              </a>
            ))}
          </p>
        </header>

        <Section title={t(L.profile, lang)}>
          <p className="text-[14px] leading-relaxed text-[#3A414A]">{t(content.cvSummary, lang)}</p>
        </Section>

        <Section title={t(L.experience, lang)}>
          {work.map(m => (
            <Entry key={m.id} m={m} lang={lang} />
          ))}
        </Section>

        <Section title={t(L.education, lang)}>
          {education.map(m => (
            <Entry key={m.id} m={m} lang={lang} />
          ))}
        </Section>

        <Section title={t(L.projects, lang)}>
          {content.projects.map(p => (
            <div key={p.id} className="mt-3 break-inside-avoid first:mt-0">
              <h3 className="text-[14px] font-medium">
                {p.title} <span className="exp-mono text-[11px] font-normal text-[#5B6470]">— {p.tech.join(' · ')}</span>
              </h3>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#3A414A]">{t(p.blurb, lang)}</p>
            </div>
          ))}
        </Section>

        <div className="grid gap-x-10 sm:grid-cols-[1fr_auto] print:grid-cols-[1fr_auto]">
          <Section title={t(L.skills, lang)}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
              {content.skills.map(g => (
                <div key={g.category.en} className="contents">
                  <dt className="text-[#5B6470]">{t(g.category, lang)}</dt>
                  <dd className="text-[#111418]">{g.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section title={t(L.languages, lang)}>
            <ul className="space-y-1.5 text-[13px]">
              {content.languages.map(l => (
                <li key={t(l.name, 'en')}>
                  {t(l.name, lang)} <span className="text-[#5B6470]">— {t(l.level, lang)}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </article>
      <div className="h-16 print:hidden" />
    </div>
  )
}
