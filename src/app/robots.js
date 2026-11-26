import { site } from '@/v3/content'

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin/', '/legacy-v2/'] }],
    sitemap: `${site.url}/sitemap.xml`,
  }
}
