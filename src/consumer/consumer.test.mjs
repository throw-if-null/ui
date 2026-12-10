// Feature: the native consumer. Boundary: the static HTML pages of this folder, served from the
// non-root path /ui/ of a real HTTP server over the build output in dist/, in a real browser. The
// pages are css-only.html and toggle.html; their criteria are the consumer criteria of UI-018.
// Run `npm run build` first; the browsers are Playwright's (`npx playwright install chromium`).
//
// UI_ENGINES=chromium,firefox,webkit runs the tests in each listed engine, as CI does.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import * as playwright from 'playwright'

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url))
const HERE = fileURLToPath(new URL('.', import.meta.url))
assert.ok(existsSync(join(DIST, 'native/native.js')), 'dist/native/native.js is missing: run `npm run build` first')

const ENGINES = (process.env.UI_ENGINES ?? 'chromium').split(',').map(name => name.trim())
const MOUNT = '/ui/'

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
}

// Serves the pages of this folder and the build output under MOUNT, and records every request's path
// and status. A path that escapes a served directory, or is outside MOUNT, gets a 404.
function startServer() {
  const requests = []
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1')
    const record = status => requests.push({ path: pathname, status })
    const relative = pathname.startsWith(MOUNT) ? pathname.slice(MOUNT.length) : null
    const candidates = relative === null ? [] : [
      [join(HERE, relative), HERE],
      [join(DIST, relative), DIST],
    ]
    const file = candidates
      .map(([candidate, base]) => (resolve(candidate).startsWith(resolve(base) + sep) && existsSync(candidate) ? candidate : null))
      .find(candidate => candidate !== null)
    if (file === null || file === undefined) {
      record(404)
      res.writeHead(404)
      res.end()
      return
    }
    record(200)
    res.writeHead(200, { 'content-type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(readFileSync(file))
  })
  return new Promise(resolvePromise => {
    server.listen(0, '127.0.0.1', () => resolvePromise({
      server,
      requests,
      origin: `http://127.0.0.1:${server.address().port}`,
    }))
  })
}

async function stopServer(harness) {
  harness.server.closeAllConnections()
  await new Promise(resolvePromise => harness.server.close(resolvePromise))
}

for (const engine of ENGINES) {
  describe(engine, () => {
    let browser
    before(async () => {
      browser = await playwright[engine].launch()
    })
    after(async () => {
      await browser?.close()
    })

    test('css-only-page: the page served from a non-root path renders with fonts and requests no design-system JS', async () => {
      const harness = await startServer()
      try {
        const context = await browser.newContext({ viewport: { width: 800, height: 600 } })
        const page = await context.newPage()
        await page.goto(`${harness.origin}${MOUNT}css-only.html`)
        // A face of each family the retro theme uses is loaded, whatever weight the page renders it at.
        await page.waitForFunction(
          () => {
            const loaded = family => [...document.fonts].some(face => face.family === family && face.status === 'loaded')
            return document.fonts.status === 'loaded' && loaded('Space Mono') && loaded('IBM Plex Sans')
          },
          null,
          { timeout: 5000 },
        )

        const served = harness.requests.filter(request => request.status === 200)
        assert.ok(
          served.some(request => request.path === `${MOUNT}styles.css`),
          'the stylesheet was not served',
        )
        assert.ok(
          served.some(request => request.path.startsWith(`${MOUNT}fonts/`) && request.path.endsWith('.woff2')),
          'no font file was served',
        )
        assert.deepEqual(
          harness.requests.filter(request => request.path.endsWith('.js')),
          [],
          'the page requested design-system JS',
        )
        await context.close()
      } finally {
        await stopServer(harness)
      }
    })

    test('selective-import: a page that imports only the Toggle module by relative URL loads only its module graph, and the toggle works', async () => {
      const harness = await startServer()
      try {
        const context = await browser.newContext()
        const page = await context.newPage()
        await page.goto(`${harness.origin}${MOUNT}toggle.html`)
        await page.waitForFunction(() => window.toggleReady === true, null, { timeout: 5000 })

        const modulesRequested = harness.requests
          .filter(request => request.path.endsWith('.js'))
          .map(request => request.path)
          .sort()
        assert.deepEqual(
          modulesRequested,
          [
            `${MOUNT}native/controller-lifecycle/controller-lifecycle.js`,
            `${MOUNT}native/toggle/toggle.js`,
            `${MOUNT}native/ui-error/ui-error.js`,
          ].sort(),
        )

        await page.evaluate(() => {
          window.changes = []
          document.querySelector('.ui-toggle').addEventListener('ui:toggle-change', event => window.changes.push(event.detail))
        })
        await page.click('.ui-toggle')
        assert.equal(await page.getAttribute('.ui-toggle', 'aria-pressed'), 'true')
        assert.deepEqual(await page.evaluate(() => window.changes), [{ pressed: true }])
        await context.close()
      } finally {
        await stopServer(harness)
      }
    })
  })
}
