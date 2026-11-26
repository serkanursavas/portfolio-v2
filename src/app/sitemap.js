import { site } from '@/v3/content'

export default function sitemap() {
  const languages = { en: `${site.url}/`, tr: `${site.url}/tr/` }
  return [
    { url: `${site.url}/`, lastModified: new Date(), changeFrequency: 'monthly', priority: 1, alternates: { languages } },
    { url: `${site.url}/tr/`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9, alternates: { languages } },
  ]
}
