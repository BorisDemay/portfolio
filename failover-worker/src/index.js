// Failover for www.borisdemay.com.
//
// Every request goes to the NAS first (through the Cloudflare Tunnel). If the NAS
// is down (tunnel offline, timeout, 5xx), the Worker serves the static copy that
// CI publishes to Cloudflare Pages on every push to main, so it is never stale.

// Time allowed for the NAS to start answering before switching to the copy
export const ORIGIN_TIMEOUT_MS = 8000
// Must match DARK_DIR in scripts/build-fallback.mjs
export const DARK_PREFIX = '/theme-dark'
const THEME_COOKIE = /(?:^|;\s*)theme=dark(?:;|$)/

export default {
  async fetch(request, env) {
    let originResponse
    try {
      originResponse = await fetchWithTimeout(request, ORIGIN_TIMEOUT_MS)
      if (originResponse.status < 500) return originResponse
    } catch {
      // Network error or timeout: the NAS is unreachable
    }

    // Only reads can be answered by a static copy
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return originResponse ?? unavailable()
    }

    try {
      const fallback = await fetchFallback(request, env.FALLBACK_ORIGIN)
      if (fallback.status < 500) {
        await originResponse?.body?.cancel()
        return fallback
      }
    } catch {
      // The copy is unreachable too
    }
    return originResponse ?? unavailable()
  },
}

async function fetchWithTimeout(request, ms) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    // The timer only covers the wait for headers: a slow download is not cut off
    return await fetch(request, { signal: controller.signal })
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
  const target = new URL(pathname, fallbackOrigin)
  target.search = url.search
  return target
}

async function fetchFallback(request, fallbackOrigin) {
  const target = fallbackUrl(request.url, request.headers.get('cookie'), fallbackOrigin)
  const res = await fetch(target, {
    method: request.method,
    headers: { accept: request.headers.get('accept') ?? '*/*' },
    redirect: 'manual',
  })

  const headers = new Headers(res.headers)
  headers.delete('x-robots-tag')
  headers.set('cache-control', 'no-store')
  headers.set('vary', 'Cookie')
  headers.set('x-served-by', 'fallback')

  // Keep redirects on the public hostname, without the theme folder
  const location = headers.get('location')
  if (location) {
    const loc = new URL(location, target)
    if (loc.origin === target.origin) {
      const publicUrl = new URL(request.url)
      publicUrl.pathname = loc.pathname.replace(new RegExp(`^${DARK_PREFIX}(?=/|$)`), '') || '/'
      publicUrl.search = loc.search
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
