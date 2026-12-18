import { test } from 'node:test'
import assert from 'node:assert/strict'
import createServer from '../nodeico-fastify.js'

test('README badge links redirect straight to npm', async t => {
  const app = createServer()
  t.after(() => app.close())

  for (const pkg of ['express', '@types/node', 'this-package-definitely-does-not-exist-12345']) {
    for (const url of [`/npm/${pkg}/`, `/npm/${pkg}`, `/npm-dl/${pkg}/`, `/npm-dl/${pkg}`]) {
      const response = await app.inject(url)
      assert.equal(response.statusCode, 302, url)
      assert.equal(response.headers.location, `https://www.npmjs.com/package/${pkg}`, url)
    }
  }
})

test('package info redirect for invalid package name', async () => {
  const app = createServer()

  const response = await app.inject({
    method: 'GET',
    url: '/npm/INVALID PACKAGE/'
  })

  assert.equal(response.statusCode, 400, 'returns 400')
  const data = JSON.parse(response.body)
  assert.ok(data.error.includes('Invalid package name'), 'error message')

  await app.close()
})
