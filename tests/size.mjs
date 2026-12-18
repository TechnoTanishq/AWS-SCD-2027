import { readFileSync, readdirSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const bytes = (file) => statSync('dist/' + file).size
const gzip = (file) => gzipSync(readFileSync('dist/' + file)).length
const assets = readdirSync('dist/assets').map((s) => 'assets/' + s)
const critical =
  gzip('index.html') +
  gzip('mark.svg') +
  bytes('art/pict-brand.webp') +
  bytes('art/guide.webp') +
  assets.filter((s) => s.includes('/index-')).reduce((sum, s) => sum + gzip(s), 0) +
  assets.filter((s) => s.endsWith('woff2')).reduce((sum, s) => sum + bytes(s), 0)
console.log({
  desktop: critical + bytes('art/sky.webp'),
  mobile: critical + bytes('art/mobile.webp'),
  deferred3D: gzip(assets.find((x) => x.includes('/scene-'))),
})
