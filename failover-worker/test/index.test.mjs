import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import worker, { fallbackUrl } from '../src/index.js'

const NAS = 'https://origin.example.com'
const FALLBACK = 'https://portfolio-890.pages.dev'
const env = { NAS_ORIGIN: NAS, FALLBACK_ORIGIN: FALLBACK }
const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
})

/** Replaces fetch: the NAS answers with `origin`, the copy with `fallback`. Returns the URLs requested. */
function mockFetch({ origin, fallback = () => new Response('copy') }) {
  const calls = []
  globalThis.fetch = async (input) => {
    const url = typeof input === 'string' ? input : input.url ?? input.toString()
    calls.push(url)
    if (url.startsWith(FALLBACK)) return fallback(url)
    assert.ok(url.startsWith(NAS), `unexpected fetch: ${url}`)
    return origin(url, input)
  }
  return calls
}

const req = (path, init) => new Request(`https://www.borisdemay.com${path}`, init)

test('passes the NAS response through when it is up', async () => {
  const calls = mockFetch({ origin: () => new Response('live', { status: 200 }) })
  const res = await worker.fetch(req('/en/agora?x=1'), env)
  assert.equal(await res.text(), 'live')
  assert.equal(res.headers.get('x-failover-source'), 'nas')
  assert.deepEqual(calls, [`${NAS}/en/agora?x=1`])
})

test('forwards method, cookie and body to the NAS', async () => {
  let seen
  mockFetch({
    origin: async (url, input) => {
      seen = { method: input.method, cookie: input.headers.get('cookie'), body: await input.text() }
      return new Response('ok')
    },
  })
  await worker.fetch(req('/contact', { method: 'POST', body: 'hello', headers: { cookie: 'theme=dark' } }), env)
  assert.deepEqual(seen, { method: 'POST', cookie: 'theme=dark', body: 'hello' })
})

test('keeps NAS redirects on the public hostname', async () => {
  mockFetch({ origin: () => new Response(null, { status: 301, headers: { location: `${NAS}/en` } }) })
  const res = await worker.fetch(req('/en/'), env)
  assert.equal(res.headers.get('location'), 'https://www.borisdemay.com/en')
})

test('keeps 404 from the NAS (not an outage)', async () => {
  mockFetch({ origin: () => new Response('nope', { status: 404 }) })
  const res = await worker.fetch(req('/missing'), env)
  assert.equal(res.status, 404)
  assert.equal(await res.text(), 'nope')
})

for (const status of [502, 530, 504]) {
  test(`serves the copy when the NAS answers ${status}`, async () => {
    const calls = mockFetch({ origin: () => new Response('down', { status }) })
    const res = await worker.fetch(req('/CV_Boris_Demay_FR.pdf?v=20261023'), env)
    assert.equal(await res.text(), 'copy')
    assert.equal(res.headers.get('x-failover-source'), 'pages')
    assert.equal(calls[1], `${FALLBACK}/CV_Boris_Demay_FR.pdf?v=20261023`)
  })
}

test('serves the copy when the NAS is unreachable', async () => {
  mockFetch({ origin: () => { throw new TypeError('network error') } })
  const res = await worker.fetch(req('/en/agora'), env)
  assert.equal(res.status, 200)
  assert.equal(await res.text(), 'copy')
})

test('drops the noindex header of pages.dev and disables caching', async () => {
  mockFetch({
    origin: () => new Response('down', { status: 530 }),
    fallback: () => new Response('copy', { headers: { 'x-robots-tag': 'noindex', 'cache-control': 'public, max-age=0' } }),
  })
  const res = await worker.fetch(req('/'), env)
  assert.equal(res.headers.get('x-robots-tag'), null)
  assert.equal(res.headers.get('cache-control'), 'no-store')
})

test('does not replay a POST on the copy', async () => {
  const calls = mockFetch({ origin: () => new Response('down', { status: 502 }) })
  const res = await worker.fetch(req('/', { method: 'POST', body: 'x' }), env)
  assert.equal(res.status, 502)
  assert.equal(calls.length, 1)
})

test('returns 503 when both the NAS and the copy are unreachable', async () => {
  mockFetch({
    origin: () => { throw new TypeError('network error') },
    fallback: () => { throw new TypeError('network error') },
  })
  const res = await worker.fetch(req('/'), env)
  assert.equal(res.status, 503)
})

test('rewrites pages.dev redirects to the public hostname', async () => {
  mockFetch({
    origin: () => new Response('down', { status: 530 }),
    fallback: () => new Response(null, { status: 308, headers: { location: `${FALLBACK}/theme-dark/agora` } }),
  })
  const res = await worker.fetch(req('/agora.html', { headers: { cookie: 'theme=dark' } }), env)
  assert.equal(res.status, 308)
  assert.equal(res.headers.get('location'), 'https://www.borisdemay.com/agora')
})

test('fallbackUrl maps pages and themes', () => {
  const map = (path, cookie) => fallbackUrl(`https://www.borisdemay.com${path}`, cookie, FALLBACK).toString()
  assert.equal(map('/'), `${FALLBACK}/`)
  assert.equal(map('/agora/'), `${FALLBACK}/agora`)
  assert.equal(map('/en', 'theme=light'), `${FALLBACK}/en`)
  assert.equal(map('/', 'a=1; theme=dark'), `${FALLBACK}/theme-dark/`)
  assert.equal(map('/en/agora', 'theme=dark'), `${FALLBACK}/theme-dark/en/agora`)
  // Files are the same in both themes
  assert.equal(map('/og-image.png', 'theme=dark'), `${FALLBACK}/og-image.png`)
  assert.equal(map('/assets/index-abc.js?x=1', 'theme=dark'), `${FALLBACK}/assets/index-abc.js?x=1`)
  // Only the exact cookie name counts
  assert.equal(map('/', 'mytheme=dark'), `${FALLBACK}/`)
})

test('serves the copy and logs an error when the NAS_ORIGIN secret is missing', async () => {
  const calls = mockFetch({ origin: () => assert.fail('the NAS must not be called') })
  const errors = []
  const realError = console.error
  console.error = (msg) => errors.push(msg)
  try {
    const res = await worker.fetch(req('/'), { FALLBACK_ORIGIN: FALLBACK })
    assert.equal(await res.text(), 'copy')
    assert.equal(res.headers.get('x-failover-source'), 'pages')
    assert.ok(calls.every((url) => url.startsWith(FALLBACK)))
    assert.match(errors[0], /NAS_ORIGIN/)
  } finally {
    console.error = realError
  }
})

for (const path of ['//evil.example/x?a=1', '///evil.example/', '/\\evil.example/x']) {
  test(`never leaves the NAS or the copy for ${JSON.stringify(path)}`, async () => {
    const calls = mockFetch({ origin: () => new Response('down', { status: 502 }) })
    await worker.fetch(req(path, { headers: { cookie: 'session=secret' } }), env)
    assert.equal(calls.length, 2)
    assert.equal(new URL(calls[0]).origin, NAS)
    assert.equal(new URL(calls[1]).origin, FALLBACK)
  })
}

test('fallbackUrl stays on the fallback origin', () => {
  assert.equal(fallbackUrl('https://www.borisdemay.com//evil.example/x', '', FALLBACK).origin, FALLBACK)
})
