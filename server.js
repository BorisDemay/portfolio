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
const DEFAULT_LANGUAGE = 'fr'
const knownRoutes = ['/', '/voucher-api', '/laravel-vue-auth', '/agora']

function normalizePath(url) {
  const path = url.split('?')[0].split('#')[0]
  if (!path || path === '') return '/'
  return path.endsWith('/') && path.length > 1 ? path.slice(0, -1) : path
}

// Cached production assets
const templateHtml = isProduction
  ? await fs.readFile('./dist/client/index.html', 'utf-8')
  : ''
const ssrManifest = isProduction
  ? await fs.readFile('./dist/client/.vite/ssr-manifest.json', 'utf-8')
  : undefined

// Create http server
const app = express()

app.get('/CVBorisDemay.pdf', (req, res) => {
  const pdfPath = path.resolve(
    isProduction ? './dist/client/CVBorisDemay.pdf' : './public/CVBorisDemay.pdf'
  )
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
  res.type('application/pdf')
  res.sendFile(pdfPath)
})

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
    const is404 = !knownRoutes.includes(normalizePath(url));

    if (!isProduction) {
      // Always read fresh template in development
      template = await fs.readFile('./index.html', 'utf-8');
      template = await vite.transformIndexHtml(url, template);
      const serverModule = await vite.ssrLoadModule('/src/entry-server.tsx');
      render = serverModule.render;
      getPageMeta = serverModule.getPageMeta;
      renderHeadHtml = serverModule.renderHeadHtml;
    } else {
      template = templateHtml;
      const serverModule = await import('./dist/server/entry-server.js');
      render = serverModule.render;
      getPageMeta = serverModule.getPageMeta;
      renderHeadHtml = serverModule.renderHeadHtml;
    }

    const meta = getPageMeta(url, DEFAULT_LANGUAGE);
    const headHtml = renderHeadHtml(meta, siteUrl);
    template = template.replace('<!--app-head-->', headHtml);
    template = template.replace(/<html lang="[^"]*">/, `<html lang="${meta.lang}">`);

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
    });

    setTimeout(() => {
      abort();
    }, ABORT_DELAY);
  } catch (e) {
    vite?.ssrFixStacktrace(e);
    console.log(e.stack);
    res.status(500).end(e.stack);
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
