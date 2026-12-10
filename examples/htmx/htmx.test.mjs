// Feature: the HTMX consumer fixture. Boundary: the fixture pages of this folder, served from the
// non-root path /ui/ of a real HTTP server over the build output in dist/ and the pinned htmx.org
// from node_modules, driven headlessly in a real browser. The criteria are the lifecycle criteria
// of UI-041: swap-enhances, cleanup-destroys and history-restore.
// Run `npm run build` first; the browser is Playwright's (`npx playwright install chromium`).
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
const ROOT = fileURLToPath(new URL('../..', import.meta.url))
assert.ok(existsSync(join(DIST, 'native/native.js')), 'dist/native/native.js is missing: run `npm run build` first')

const HTMX = 'node_modules/htmx.org/dist/htmx.min.js'
assert.ok(existsSync(join(ROOT, HTMX)), 'htmx.org is missing: run `npm ci` first')
const HTMX_VERSION = JSON.parse(readFileSync(join(ROOT, 'node_modules/htmx.org/package.json'), 'utf8')).version
assert.equal(HTMX_VERSION, '2.0.11', 'the fixture pins htmx.org 2.0.11, whose hooks the adapter relies on')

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

// Serves the pages of this folder, the build output and the repository root under MOUNT. The root
// candidate lets the fixture page load the pinned htmx.org out of node_modules. A path that escapes
// a served directory, or is outside MOUNT, gets a 404.
function startServer() {
  const requests = []
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1')
    const record = status => requests.push({ path: pathname, status })
    const relative = pathname.startsWith(MOUNT) ? pathname.slice(MOUNT.length) : null
    const candidates = relative === null ? [] : [
      [join(HERE, relative), HERE],
      [join(DIST, relative), DIST],
      [join(ROOT, relative), ROOT],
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

const waitReady = page => page.waitForFunction(() => window.htmxUi?.ready === true, null, { timeout: 5000 })
const waitEnhanced = (page, kind, id, count) =>
  page.waitForFunction(
    ([expectedKind, expectedId, expectedCount]) =>
      window.htmxUi.enhanced.filter(entry => entry.kind === expectedKind && entry.id === expectedId).length >= expectedCount,
    [kind, id, count],
    { timeout: 5000 },
  )

for (const engine of ENGINES) {
  describe(engine, () => {
    let browser
    before(async () => {
      browser = await playwright[engine].launch()
    })
    after(async () => {
      await browser?.close()
    })

    test('swap-enhances: an inner, outer and out-of-band swap each enhance their component once, and the components work', async () => {
      const harness = await startServer()
      try {
        const context = await browser.newContext()
        const page = await context.newPage()
        const pageErrors = []
        page.on('pageerror', error => pageErrors.push(error.message))

        await page.goto(`${harness.origin}${MOUNT}index.html`)
        await waitReady(page)
        // The page really runs the pinned htmx version.
        assert.equal(await page.evaluate('htmx.version'), '2.0.11')

        await page.click('#load-toggle')
        await waitEnhanced(page, 'toggle', 'slot-toggle', 1)
        await page.click('#load-dialog')
        await waitEnhanced(page, 'dialog', 'loaded-dialog', 1)
        await page.click('#load-oob')
        await waitEnhanced(page, 'toggle', 'swapped-toggle', 1)
        await waitEnhanced(page, 'toggle', 'oob-replacement-toggle', 1)

        const counts = await page.evaluate(() => ({
          slotToggle: window.htmxUi.enhanced.filter(entry => entry.kind === 'toggle' && entry.id === 'slot-toggle').length,
          loadedDialog: window.htmxUi.enhanced.filter(entry => entry.kind === 'dialog' && entry.id === 'loaded-dialog').length,
          swappedToggle: window.htmxUi.enhanced.filter(entry => entry.kind === 'toggle' && entry.id === 'swapped-toggle').length,
          oobReplacement: window.htmxUi.enhanced.filter(entry => entry.kind === 'toggle' && entry.id === 'oob-replacement-toggle').length,
          errors: window.htmxUi.errors,
        }))
        assert.equal(counts.slotToggle, 1, 'the inner swap enhanced its toggle more than once')
        assert.equal(counts.loadedDialog, 1, 'the outer swap enhanced its dialog more than once')
        assert.equal(counts.swappedToggle, 1, 'the swapped toggle of the out-of-band fragment was enhanced more than once')
        assert.equal(counts.oobReplacement, 1, 'the out-of-band swap enhanced its toggle more than once')
        assert.deepEqual(counts.errors, [], 'enhancement raised a UiError, so an element was enhanced twice or has wrong markup')

        // The inserted components work.
        await page.evaluate(() => {
          window.changes = []
          document.getElementById('slot-toggle').addEventListener('ui:toggle-change', event => window.changes.push(event.detail))
        })
        await page.click('#slot-toggle')
        assert.equal(await page.getAttribute('#slot-toggle', 'aria-pressed'), 'true')
        assert.deepEqual(await page.evaluate(() => window.changes), [{ pressed: true }])
        await page.click('#oob-replacement-toggle')
        assert.equal(await page.getAttribute('#oob-replacement-toggle', 'aria-pressed'), 'true')
        await page.click('#open-loaded-dialog')
        assert.equal(await page.getAttribute('#loaded-dialog', 'open'), '')

        assert.deepEqual(pageErrors, [])
        await context.close()
      } finally {
        await stopServer(harness)
      }
    })

    test('cleanup-destroys: htmx removes an enhanced element only after its handle is destroyed', async () => {
      const harness = await startServer()
      try {
        const context = await browser.newContext()
        const page = await context.newPage()
        const pageErrors = []
        page.on('pageerror', error => pageErrors.push(error.message))

        await page.goto(`${harness.origin}${MOUNT}index.html`)
        await waitReady(page)
        // The test keeps the trigger of the initial dialog, so it can reach the element after the
        // swap has removed it.
        await page.evaluate(() => {
          window.uiTest = { initialTrigger: document.getElementById('open-initial-dialog') }
        })

        await page.click('#load-toggle')
        await page.click('#load-dialog')
        await page.click('#load-oob')
        await waitEnhanced(page, 'toggle', 'slot-toggle', 1)
        await waitEnhanced(page, 'dialog', 'loaded-dialog', 1)
        await waitEnhanced(page, 'toggle', 'oob-replacement-toggle', 1)

        const report = await page.evaluate(() => {
          const destroyed = id => window.htmxUi.destroyed.find(entry => entry.element.id === id)
          const toggle = destroyed('initial-toggle')
          const oob = destroyed('initial-oob-toggle')
          const dialog = destroyed('initial-dialog')
          let toggleChange = null
          toggle.element.addEventListener('ui:toggle-change', event => { toggleChange = event.detail })
          toggle.element.click()
          let oobChange = null
          oob.element.addEventListener('ui:toggle-change', event => { oobChange = event.detail })
          oob.element.click()
          window.uiTest.initialTrigger.click()
          return {
            toggleConnectedAtDestroy: toggle.connected,
            oobConnectedAtDestroy: oob.connected,
            dialogConnectedAtDestroy: dialog.connected,
            toggleConnected: toggle.element.isConnected,
            togglePressed: toggle.element.getAttribute('aria-pressed'),
            toggleChange,
            oobConnected: oob.element.isConnected,
            oobPressed: oob.element.getAttribute('aria-pressed'),
            oobChange,
            dialogConnected: dialog.element.isConnected,
            dialogOpen: dialog.element.open,
            errors: window.htmxUi.errors,
          }
        })
        assert.equal(report.toggleConnectedAtDestroy, true, 'the inner swap destroyed the toggle after removing it')
        assert.equal(report.oobConnectedAtDestroy, true, 'the out-of-band swap destroyed the toggle after removing it')
        assert.equal(report.dialogConnectedAtDestroy, true, 'the outer swap destroyed the dialog after removing it')
        assert.equal(report.toggleConnected, false, 'the inner swap did not remove the toggle')
        assert.equal(report.oobConnected, false, 'the out-of-band swap did not remove the toggle')
        assert.equal(report.dialogConnected, false, 'the outer swap did not remove the dialog')
        assert.equal(report.togglePressed, 'false', 'the destroyed toggle still reacted to a click')
        assert.equal(report.toggleChange, null, 'the destroyed toggle still dispatched ui:toggle-change')
        assert.equal(report.oobPressed, 'false', 'the destroyed toggle still reacted to a click')
        assert.equal(report.oobChange, null, 'the destroyed toggle still dispatched ui:toggle-change')
        assert.equal(report.dialogOpen, false, 'the destroyed dialog still opened through its trigger')
        assert.deepEqual(report.errors, [])
        assert.deepEqual(pageErrors, [])
        await context.close()
      } finally {
        await stopServer(harness)
      }
    })

    test('history-restore: going back restores a fresh element, enhanced again without an invalid-state error', async () => {
      const harness = await startServer()
      try {
        const context = await browser.newContext()
        const page = await context.newPage()
        const pageErrors = []
        page.on('pageerror', error => pageErrors.push(error.message))

        await page.goto(`${harness.origin}${MOUNT}index.html`)
        await waitReady(page)

        // The snapshot then carries the pressed state of the initial toggle.
        await page.click('#initial-toggle')
        assert.equal(await page.getAttribute('#initial-toggle', 'aria-pressed'), 'true')
        await page.click('#to-page-two')
        await waitEnhanced(page, 'toggle', 'page-two-toggle', 1)
        assert.equal(new URL(page.url()).pathname, `${MOUNT}page2.html`)

        await page.goBack()
        await page.waitForFunction(
          () => {
            const enhanced = window.htmxUi.enhanced.filter(entry => entry.kind === 'toggle' && entry.id === 'initial-toggle')
            return enhanced.length >= 2 && document.getElementById('initial-toggle')?.getAttribute('aria-pressed') === 'true'
          },
          null,
          { timeout: 5000 },
        )

        const report = await page.evaluate(() => {
          const enhanced = window.htmxUi.enhanced.filter(entry => entry.kind === 'toggle' && entry.id === 'initial-toggle')
          const pressedAtRestore = enhanced[1].element.getAttribute('aria-pressed')
          let change = null
          document.getElementById('initial-toggle').addEventListener('ui:toggle-change', event => { change = event.detail })
          document.getElementById('initial-toggle').click()
          return {
            enhancements: enhanced.length,
            restoredIsFresh: enhanced[0].element !== enhanced[1].element,
            restoredConnected: enhanced[1].element.isConnected,
            pressedAtRestore,
            pageTwoDestroyedBeforeRestore: window.htmxUi.destroyed.some(entry => entry.id === 'page-two-toggle' && entry.connected === true),
            pressedAfterClick: document.getElementById('initial-toggle').getAttribute('aria-pressed'),
            change,
            errors: window.htmxUi.errors,
          }
        })
        assert.equal(report.enhancements, 2, 'the restored toggle was not enhanced exactly a second time')
        assert.ok(report.restoredIsFresh, 'the restore enhanced the destroyed element instead of a fresh one')
        assert.equal(report.restoredConnected, true, 'the restored toggle is not in the page')
        assert.equal(report.pressedAtRestore, 'true', 'the restored toggle lost the state the snapshot carried')
        assert.equal(report.pageTwoDestroyedBeforeRestore, true, 'the restore removed page two while its toggle handle was live')
        assert.equal(report.pressedAfterClick, 'false', 'the restored toggle did not react to a click')
        assert.deepEqual(report.change, { pressed: false })
        assert.deepEqual(report.errors, [], 'the restore raised a UiError, so an element was enhanced twice or has wrong markup')
        assert.equal(new URL(page.url()).pathname, `${MOUNT}index.html`)
        assert.deepEqual(pageErrors, [])
        await context.close()
      } finally {
        await stopServer(harness)
      }
    })
  })
}
