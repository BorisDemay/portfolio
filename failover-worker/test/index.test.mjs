import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import worker, { fallbackUrl } from '../src/index.js'

const FALLBACK = 'https://portfolio-fallback.pages.dev'
const env = { FALLBACK_ORIGIN: FALLBACK }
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
    return url.startsWith(FALLBACK) ? fallback(url) : origin(url)
  }
  return calls
}

const req = (path, init) => new Request(`https://www.borisdemay.com${path}`, init)

test('passes the NAS response through when it is up', async () => {
  const calls = mockFetch({ origin: () => new Response('live', { status: 200 }) })
  const res = await worker.fetch(req('/'), env)
  assert.equal(await res.text(), 'live')
  assert.equal(calls.length, 1)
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
    assert.equal(res.headers.get('x-served-by'), 'fallback')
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
