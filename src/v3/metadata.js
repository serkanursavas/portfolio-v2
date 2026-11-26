import { site, t } from './content'
import { homePath } from './paths'

// Sayfa meta bilgisi + iki dil arasında hreflang bağlantıları
export function pageMetadata(lang) {
  const title = t(site.meta.title, lang)
  const description = t(site.meta.description, lang)
  // Paylaşım kartı: src/app/opengraph-image.js
  const images = [{ url: '/opengraph-image/', width: 1200, height: 630, alt: title }]
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    alternates: {
      canonical: homePath(lang),
      languages: { en: homePath('en'), tr: homePath('tr'), 'x-default': homePath('en') },
    },
    openGraph: {
      title,
      description,
      url: homePath(lang),
      siteName: site.name,
      locale: lang === 'tr' ? 'tr_TR' : 'en_US',
      type: 'website',
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
