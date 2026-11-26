// Dil bazlı adresler (next.config: trailingSlash: true)
export const homePath = lang => (lang === 'tr' ? '/tr/' : '/')
export const cvPath = lang => (lang === 'tr' ? '/tr/cv/' : '/cv/')
export const otherLang = lang => (lang === 'tr' ? 'en' : 'tr')

export function rememberLang(lang) {
  try {
    localStorage.setItem('lang', lang)
  } catch {
    // Gizli sekme vb. — tercih hatırlanmaz, sorun değil.
  }
}

export function savedLang() {
  try {
    return localStorage.getItem('lang')
  } catch {
    return null
  }
}
