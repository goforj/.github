import assert from 'node:assert/strict'
import test from 'node:test'
import worker from './worker.mjs'

test('Go can discover the CLI and library packages while the origin is offline', async t => {
  const origin = t.mock.method(globalThis, 'fetch', () => { throw new Error('docs offline') })
  const lookups = [
    ['/forj?go-get=1', 'goforj.dev/forj git https://github.com/goforj/goforj cmd/forj'],
    ['/httpclient?go-get=1', 'goforj.dev/httpclient git https://github.com/goforj/httpclient vanity'],
    ['/httpclient/httpclienttest?go-get=1', 'goforj.dev/httpclient git https://github.com/goforj/httpclient vanity'],
  ]
  for (const [path, metadata] of lookups) {
    const request = new Request('https://goforj.dev' + path)
    const response = await worker.fetch(request)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type'), /^text\/html/)
    assert.ok((await response.text()).includes(`<meta name="go-import" content="${metadata}">`))
  }
  const head = await worker.fetch(new Request('https://goforj.dev/forj?go-get=1', { method: 'HEAD' }))
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')
  assert.equal(origin.mock.callCount(), 0)
})

test('ordinary requests and names sharing only a prefix reach the origin intact', async t => {
  const originResponse = new Response('docs')
  const origin = t.mock.method(globalThis, 'fetch', () => originResponse)
  for (const [path, method] of [
    ['/forj', 'GET'], ['/forj?go-get=0', 'GET'], ['/forj?go-get=1', 'POST'],
    ['/forj-other?go-get=1', 'GET'],
  ]) {
    const request = new Request('https://goforj.dev' + path, { method })
    assert.equal(await worker.fetch(request), originResponse)
    assert.equal(origin.mock.calls.at(-1).arguments[0], request)
  }
})
