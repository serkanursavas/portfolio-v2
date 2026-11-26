import { ImageResponse } from 'next/og'

// Sosyal medyada paylaşılınca görünen kart: terminal görünümünde ad ve ünvan.
export const alt = 'Serkan Ursavaş — Software Engineer'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Türkçe karakterler için Geist Mono'yu build sırasında indirir; olmazsa yedek fontla çizer.
async function loadFont() {
  try {
    const css = await (await fetch('https://fonts.googleapis.com/css2?family=Geist+Mono:wght@500')).text()
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1]
    return url ? await (await fetch(url)).arrayBuffer() : null
  } catch {
    return null
  }
}

export default async function OpengraphImage() {
  const font = await loadFont()
  const name = font ? 'Serkan Ursavaş' : 'Serkan Ursavas'
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px 96px',
          background: '#131A25',
          color: '#E2E8E4',
          fontFamily: font ? 'Geist Mono' : undefined,
        }}
      >
        <div style={{ display: 'flex', fontSize: 34 }}>
          <span style={{ color: '#3CF27B' }}>serkan@ursavas</span>
          <span style={{ color: '#8794A1' }}>:</span>
          <span style={{ color: '#7CCFFF' }}>~</span>
          <span style={{ color: '#8794A1' }}>$ whoami</span>
        </div>
        <div style={{ display: 'flex', fontSize: 96, marginTop: 36, letterSpacing: -2 }}>{name}</div>
        <div style={{ display: 'flex', fontSize: 44, marginTop: 18, color: '#3CF27B' }}>Software Engineer</div>
        <div style={{ display: 'flex', fontSize: 28, marginTop: 48, color: '#8794A1' }}>Java · Spring Boot · Vue · React · React Native</div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: 'Geist Mono', data: font, weight: 500, style: 'normal' }] : [] }
  )
}
