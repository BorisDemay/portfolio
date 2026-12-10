// Builds the static copy of the site that Cloudflare Pages serves when the NAS is down.
//
// It starts the real production server (after `npm run build`) and saves what it
// returns, so the copy matches production exactly. Each page is saved twice: with
// the light theme, and with the dark theme under /theme-dark, because the server
// renders the theme from a cookie. The failover Worker picks the right one.
//
// Output: dist/static, ready for `wrangler pages deploy`.
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import net from 'node:net'
import path from 'node:path'

const OUT_DIR = 'dist/static'
const CLIENT_DIR = 'dist/client'
const SITE_URL = 'https://www.borisdemay.com'
// Must match DARK_PREFIX in failover-worker/src/index.js
const DARK_DIR = 'theme-dark'
const THEMES = [
  { dir: '', cookie: 'theme=light' },
  { dir: DARK_DIR, cookie: 'theme=dark' },
]

/** "/" -> "index.html", "/agora" -> "agora.html", "/en/agora" -> "en/agora.html" */
function pageFile(pagePath) {
  return pagePath === '/' ? 'index.html' : `${pagePath.slice(1)}.html`
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, () => {
      const { port } = srv.address()
      srv.close(() => resolve(port))
    })
  })
}

async function waitForServer(base, server) {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(`server exited with code ${server.exitCode}`)
    try {
      await fetch(`${base}/robots.txt`)
      return
    } catch {
      await new Promise((r) => setTimeout(r, 100))
    }
  }
  throw new Error('server did not start')
}

async function get(base, pagePath, { cookie, status = 200 } = {}) {
  const res = await fetch(`${base}${pagePath}`, { headers: cookie ? { cookie } : {} })
  if (res.status !== status) throw new Error(`GET ${pagePath}: expected ${status}, got ${res.status}`)
  return res.text()
}

async function write(file, content) {
  const target = path.join(OUT_DIR, file)
  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(target, content)
}

async function main() {
  await fs.access(path.join(CLIENT_DIR, 'index.html')).catch(() => {
    throw new Error('dist/client is missing: run `npm run build` first')
  })

  // Static files (assets, CVs, images), without the SSR template and manifest
  await fs.rm(OUT_DIR, { recursive: true, force: true })
  await fs.cp(CLIENT_DIR, OUT_DIR, {
    recursive: true,
    filter: (src) => !['.vite', 'index.html'].includes(path.relative(CLIENT_DIR, src)),
  })

  const port = await freePort()
  const base = `http://127.0.0.1:${port}`
  const server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), SITE_URL, NOINDEX: '' },
    stdio: ['ignore', 'ignore', 'inherit'],
  })

  try {
    await waitForServer(base, server)

    // The sitemap lists every page in both languages
    const sitemap = await get(base, '/sitemap.xml')
    const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
    if (pages.length === 0) throw new Error('no pages found in the sitemap')

    await write('sitemap.xml', sitemap)
    await write('robots.txt', await get(base, '/robots.txt'))

    for (const { dir, cookie } of THEMES) {
      for (const page of pages) {
        await write(path.join(dir, pageFile(page)), await get(base, page, { cookie }))
      }
      // Pages serves the closest 404.html, so English paths get an English page
      await write(path.join(dir, '404.html'), await get(base, '/fallback-not-found', { cookie, status: 404 }))
      await write(path.join(dir, 'en/404.html'), await get(base, '/en/fallback-not-found', { cookie, status: 404 }))
    }

    // Keep the pages.dev address out of search engines (the Worker removes this header)
    await write('_headers', [
      'https://:project.pages.dev/*',
      '  X-Robots-Tag: noindex',
      'https://:version.:project.pages.dev/*',
      '  X-Robots-Tag: noindex',
      '',
    ].join('\n'))

    console.log(`Static copy written to ${OUT_DIR}: ${pages.length} pages x ${THEMES.length} themes`)
  } finally {
    server.kill()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
