import { site, t } from './content'
import { cvPath, homePath } from './paths'

const CV_TITLE = { en: 'CV — Serkan Ursavaş', tr: 'CV — Serkan Ursavaş' }

// Sayfa meta bilgisi + iki dil arasında hreflang bağlantıları
export function pageMetadata(lang, page = 'home') {
  const path = page === 'cv' ? cvPath : homePath
  const title = page === 'cv' ? t(CV_TITLE, lang) : t(site.meta.title, lang)
  const description = t(site.meta.description, lang)
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    alternates: {
      canonical: path(lang),
      languages: { en: path('en'), tr: path('tr'), 'x-default': path('en') },
    },
    openGraph: {
      title,
      description,
      url: path(lang),
      siteName: site.name,
      locale: lang === 'tr' ? 'tr_TR' : 'en_US',
      type: page === 'cv' ? 'profile' : 'website',
    },
  }
}
