/** @type {import('next').NextConfig} */

// v2'den kalan eski adresler artık yeni ana sayfaya kalıcı olarak yönlenir.
const retired = ['/about', '/works', '/contacts', '/cv', '/tr/cv']

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
]

const nextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  async redirects() {
    return retired.flatMap(path => [
      { source: path, destination: '/', permanent: true },
      { source: `${path}/`, destination: '/', permanent: true },
    ])
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  images: {
    // Yalnızca kendi sunucularımızdaki görseller optimize edilir.
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '8081', pathname: '/**' },
      { protocol: 'http', hostname: 'localhost', port: '8082', pathname: '/**' },
      { protocol: 'https', hostname: 'serkanursavas.me', pathname: '/uploads/**' },
      { protocol: 'https', hostname: 'serkanursavas.me', pathname: '/skills-upload/**' },
      { protocol: 'https', hostname: 'serkanursavas.me', pathname: '/blog-upload/**' },
    ],
    minimumCacheTTL: 300,
  },
}

export default nextConfig
