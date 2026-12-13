import fs from 'node:fs/promises'
import path from 'node:path'
import express from 'express'
import { Transform } from 'node:stream'

// Constants
const isProduction = process.env.NODE_ENV === 'production'
const port = process.env.PORT || 5173
const base = process.env.BASE || '/'
const siteUrl = process.env.SITE_URL
const ABORT_DELAY = 10000
// Set NOINDEX=true on preprod so search engines skip it
const noIndex = process.env.NOINDEX === 'true'

// Cached production assets
const templateHtml = isProduction
  ? await fs.readFile('./dist/client/index.html', 'utf-8')
  : ''
const ssrManifest = isProduction
  ? await fs.readFile('./dist/client/.vite/ssr-manifest.json', 'utf-8')
  : undefined

// Create http server
const app = express()
app.disable('x-powered-by')

// robots.txt and sitemap.xml are generated so preprod can opt out of indexing
const pagePaths = ['/', '/agora', '/infrastructure', '/cockpit', '/synapse', '/offgrid', '/candidatures', '/laravel-vue-auth', '/voucher-api']
const publicSiteUrl = (siteUrl || 'https://www.borisdemay.com').replace(/\/$/, '')

app.get('/robots.txt', (req, res) => {
  res.type('text/plain')
  res.send(noIndex
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${publicSiteUrl}/sitemap.xml\n`)
})

app.get('/sitemap.xml', (req, res) => {
  const url = (p) => `${publicSiteUrl}${p}`
  const entries = pagePaths.map((fr) => {
    const en = fr === '/' ? '/en' : `/en${fr}`
    const links = [['fr', fr], ['en', en], ['x-default', fr]]
      .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(href)}"/>`)
      .join('\n')
    return [fr, en].map((loc) => `  <url>\n    <loc>${url(loc)}</loc>\n${links}\n  </url>`).join('\n')
  }).join('\n')
  res.type('application/xml')
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`)
})

if (noIndex) {
  app.use((req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    next()
  })
}

// Add Vite or respective production middlewares
let vite
if (!isProduction) {
  const { createServer } = await import('vite')
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    base
  })
  app.use(vite.middlewares)
} else {
  const compression = (await import('compression')).default
  const sirv = (await import('sirv')).default
  app.use(compression())
  app.use(base, sirv('./dist/client', { extensions: [] }))
}

// Serve HTML
app.use('*', async (req, res) => {
  const url = req.originalUrl.replace(base, '');

  // Check if the request is for a static asset
  if (/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|map)$/.test(url)) {
    console.log(`Static asset request for: ${url}`);
    res.status(404).end();
    return;
  }

  try {
    let template;
    let render;
    let getPageMeta;
    let renderHeadHtml;
    let isKnownRoute;
    let readThemeCookie;

    if (!isProduction) {
      // Always read fresh template in development
      template = await fs.readFile('./index.html', 'utf-8');
      template = await vite.transformIndexHtml(url, template);
      const serverModule = await vite.ssrLoadModule('/src/entry-server.tsx');
      render = serverModule.render;
      getPageMeta = serverModule.getPageMeta;
      renderHeadHtml = serverModule.renderHeadHtml;
      isKnownRoute = serverModule.isKnownRoute;
      readThemeCookie = serverModule.readThemeCookie;
    } else {
      template = templateHtml;
      const serverModule = await import('./dist/server/entry-server.js');
      render = serverModule.render;
      getPageMeta = serverModule.getPageMeta;
      renderHeadHtml = serverModule.renderHeadHtml;
      isKnownRoute = serverModule.isKnownRoute;
      readThemeCookie = serverModule.readThemeCookie;
    }

    const is404 = !isKnownRoute(url);
    const meta = getPageMeta(url);
    const headHtml = renderHeadHtml(meta, siteUrl);
    const dark = readThemeCookie(req.headers.cookie) === true;
    template = template.replace('<!--app-head-->', headHtml);
    template = template.replace(
      /<html lang="[^"]*">/,
      `<html lang="${meta.lang}"${dark ? ' class="dark" style="color-scheme: dark"' : ''}>`
    );
    // The page depends on the theme cookie, so shared caches must not mix versions
    res.setHeader('Vary', 'Cookie');

    let didError = false;

    const { pipe, abort } = render(url, ssrManifest, {
      onShellError() {
        res.status(500);
        res.set({ 'Content-Type': 'text/html' });
        res.send('<h1>Something went wrong</h1>');
      },
      onShellReady() {
        console.log("Rendu côté serveur en cours...");
        res.status(didError ? 500 : is404 ? 404 : 200);
        res.set({ 'Content-Type': 'text/html' });

        const transformStream = new Transform({
          transform(chunk, encoding, callback) {
            res.write(chunk, encoding);
            callback();
          }
        });

        const [htmlStart, htmlEnd] = template.split(`<!--app-html-->`);

        res.write(htmlStart);

        transformStream.on('finish', () => {
          res.end(htmlEnd);
        });

        pipe(transformStream);
      },
      onError(error) {
        didError = true;
        console.error(error);
      }
    }, req.headers.cookie);

    setTimeout(() => {
      abort();
    }, ABORT_DELAY);
  } catch (e) {
    vite?.ssrFixStacktrace(e);
    console.error(e.stack);
    // Never send the stack trace to visitors in production
    res.status(500).end(isProduction ? 'Internal Server Error' : e.stack);
  }
});

const originalConsoleError = console.error;
console.error = (msg, ...args) => {
  if (typeof msg === 'string' && msg.includes('Warning: useLayoutEffect does nothing on the server')) {
    return;
  }
  originalConsoleError(msg, ...args);
};

// Start http server
app.listen(port, () => {
  console.log(`Server started at http://localhost:${port}`)
})
