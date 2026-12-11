// Failover for www.borisdemay.com.
//
// www.borisdemay.com is a custom domain of the Pages project, and this Worker runs
// in front of it. Every request goes to the NAS first (through the Cloudflare Tunnel,
// at NAS_ORIGIN). If the NAS is down (tunnel offline, timeout, 5xx), the Worker
// serves the static copy that Cloudflare Pages builds from this repository on every
// push to main, so the copy is never stale. The X-Failover-Source header says which one answered.

// Time allowed for the NAS to start answering before switching to the copy
export const ORIGIN_TIMEOUT_MS = 5000
// Must match DARK_DIR in scripts/build-fallback.mjs
export const DARK_PREFIX = '/theme-dark'
const THEME_COOKIE = /(?:^|;\s*)theme=dark(?:;|$)/

export default {
  async fetch(request, env) {
    let nasResponse
    if (!env.NAS_ORIGIN) {
      // The NAS_ORIGIN secret is missing: say so in the Worker logs instead of failing silently
      console.error('NAS_ORIGIN is not set: serving the static copy only')
    }
    try {
      if (env.NAS_ORIGIN) nasResponse = await fetchNas(request, env.NAS_ORIGIN)
      if (nasResponse && nasResponse.status < 500) return nasResponse
    } catch {
      // Network error or timeout: the NAS is unreachable
    }

    // Only reads can be answered by a static copy
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return nasResponse ?? unavailable()
    }

    try {
      const fallback = await fetchFallback(request, env.FALLBACK_ORIGIN)
      if (fallback.status < 500) {
        await nasResponse?.body?.cancel()
        return fallback
      }
    } catch {
      // The copy is unreachable too
    }
    return nasResponse ?? unavailable()
  },
}

/**
 * Path and query on a fixed origin. Never resolve the path against the origin:
 * "//other.host/x" would be read as a protocol-relative URL and leave the origin.
 */
function onOrigin(pathname, search, origin) {
  const target = new URL(origin)
  target.pathname = pathname
  target.search = search
  target.hash = ''
  // Belt and braces: refuse anything that would leave the configured origin
  if (target.origin !== new URL(origin).origin) throw new Error('upstream origin mismatch')
  return target
}

async function fetchNas(request, nasOrigin) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ORIGIN_TIMEOUT_MS)
  try {
    // Keeps method, headers (theme cookie) and body; the timer only covers the
    // wait for headers, so a slow download is not cut off
    const source = new URL(request.url)
    const target = onOrigin(source.pathname, source.search, nasOrigin)
    const res = await fetch(new Request(target, request), {
      redirect: 'manual',
      signal: controller.signal,
    })
    return withSource(res, 'nas', request.url, target)
  } finally {
    clearTimeout(timer)
  }
}

/** URL of the static copy for a request: pages use the dark variant when the theme cookie says so. */
export function fallbackUrl(requestUrl, cookieHeader, fallbackOrigin) {
  const url = new URL(requestUrl)
  // Prod accepts "/agora/"; Pages would redirect it, so drop the trailing slash
  let pathname = url.pathname.replace(/\/+$/, '') || '/'
  const isPage = !/\.[^/]*$/.test(pathname)
  if (isPage && THEME_COOKIE.test(cookieHeader ?? '')) {
    pathname = pathname === '/' ? `${DARK_PREFIX}/` : `${DARK_PREFIX}${pathname}`
  }
  return onOrigin(pathname, url.search, fallbackOrigin)
}

async function fetchFallback(request, fallbackOrigin) {
  const target = fallbackUrl(request.url, request.headers.get('cookie'), fallbackOrigin)
  const res = await fetch(target, {
    method: request.method,
    headers: { accept: request.headers.get('accept') ?? '*/*' },
    redirect: 'manual',
  })
  const out = withSource(res, 'pages', request.url, target)
  out.headers.delete('x-robots-tag')
  out.headers.set('cache-control', 'no-store')
  out.headers.set('vary', 'Cookie')
  return out
}

/** Copies a response, tags its source and keeps redirects on the public hostname. */
function withSource(res, source, requestUrl, upstreamUrl) {
  const headers = new Headers(res.headers)
  headers.set('x-failover-source', source)

  const location = headers.get('location')
  if (location) {
    const loc = new URL(location, upstreamUrl)
    if (loc.origin === upstreamUrl.origin) {
      const publicUrl = new URL(requestUrl)
      publicUrl.pathname = loc.pathname.replace(new RegExp(`^${DARK_PREFIX}(?=/|$)`), '') || '/'
      publicUrl.search = loc.search
      publicUrl.hash = loc.hash
      headers.set('location', publicUrl.toString())
    }
  }

  return new Response(res.body, { status: res.status, statusText: res.statusText, headers })
}

function unavailable() {
  return new Response('Service temporarily unavailable', {
    status: 503,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '60' },
  })
}
