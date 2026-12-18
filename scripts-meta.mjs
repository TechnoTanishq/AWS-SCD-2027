// External metadata stays dormant until the organizer supplies the canonical URL.
import { readFileSync, writeFileSync } from 'node:fs'
const origin = process.env.SITE_ORIGIN
if (origin) {
  const url = new URL(origin)
  if (url.protocol !== 'https:') throw Error('SITE_ORIGIN must be HTTPS')
  const base = url.origin
  const file = 'dist/index.html'
  writeFileSync(
    file,
    readFileSync(file, 'utf8')
      .replaceAll('content="/art/share.webp"', 'content="' + base + '/art/share.webp"')
      .replace('</head>', '<link rel="canonical" href="' + base + '/"/></head>'),
  )
  writeFileSync(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
      base +
      '/</loc></url></urlset>',
  )
  writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + base + '/sitemap.xml\n')
}
