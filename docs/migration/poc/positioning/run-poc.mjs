// Driver of the UI-029 positioning PoC. It serves the fixture of this folder, the built stylesheet
// from dist/ (run `npm run build` first) and @floating-ui/dom from node_modules/ over a local HTTP
// server with a strict content-security-policy header, and drives both candidates through the same
// steps in Playwright's Chromium. It is evidence-gathering for UI-029, not a repository test:
//
//   npm run build
//   node docs/migration/poc/positioning/run-poc.mjs
//
// The page carries one inline script, the import map; the header pins it with its SHA-256 hash, so
// the page needs neither 'unsafe-inline' nor 'unsafe-eval'. A CSP violation, a page error or a
// failed request fails the CSP row.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const DIST = fileURLToPath(new URL('../../../../dist/', import.meta.url))
const NODE_MODULES = fileURLToPath(new URL('../../../../node_modules/', import.meta.url))
assert.ok(existsSync(join(DIST, 'styles.css')), 'dist/styles.css is missing: run `npm run build` first')

const IMPORT_MAP = readFileSync(join(HERE, 'poc.html'), 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${createHash('sha256').update(IMPORT_MAP).digest('base64')}'`,
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
].join('; ')

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const MOUNTS = [
  ['/poc/', HERE],
  ['/ui/', DIST],
  ['/vendor/', NODE_MODULES],
]

function startServer() {
  const connections = new Set()
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1')
    const mount = MOUNTS.find(([prefix]) => pathname.startsWith(prefix))
    const relative = mount === undefined ? null : pathname.slice(mount[0].length)
    const file = mount === undefined || relative === null ? null : (() => {
      const candidate = join(mount[1], relative)
      return resolve(candidate).startsWith(resolve(mount[1]) + sep) && existsSync(candidate) ? candidate : null
    })()
    if (file === null) {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, {
      'content-type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream',
      'content-security-policy': CSP,
    })
    res.end(readFileSync(file))
  })
  server.on('connection', connection => {
    connections.add(connection)
    connection.on('close', () => connections.delete(connection))
  })
  return new Promise(resolvePromise => {
    server.listen(0, '127.0.0.1', () => resolvePromise({
      server,
      stop: () => {
        for (const connection of connections) connection.destroy()
        return new Promise(resolvePromise => server.close(resolvePromise))
      },
      origin: `http://127.0.0.1:${server.address().port}`,
    }))
  })
}

const geometry = (page, selector) => page.evaluate(elementSelector => {
  const element = document.querySelector(elementSelector)
  const rect = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  return {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    side: element.dataset.side ?? null,
    availableHeight: style.getPropertyValue('--available-height').trim(),
    anchorWidth: style.getPropertyValue('--anchor-width').trim(),
    maxHeight: style.maxHeight,
    writes: element.__pocWrites ?? 0,
    popoverOpen: element.matches(':popover-open'),
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
  }
}, selector)

/** Waits until the popup's write counter passes `previous`, so both candidates have applied. */
const settled = (page, selector, previous) => page.waitForFunction(
  ({ elementSelector, baseline }) => (document.querySelector(elementSelector).__pocWrites ?? 0) > baseline,
  { elementSelector: selector, baseline: previous },
  { timeout: 5000 },
)

async function open(page, id) {
  const previous = await page.evaluate(popupId => document.getElementById(popupId).__pocWrites ?? 0, id)
  await page.evaluate(popupId => window.__pocOpen(popupId), id)
  await settled(page, `#${id}`, previous)
}

const CLOSE_CYCLES = 30

const SCENARIOS = [
  {
    axis: 'top layer',
    async run(page, record) {
      await open(page, 'menu-center')
      const popup = await geometry(page, '#menu-center')
      const trigger = await geometry(page, '#menu-center-trigger')
      assert.ok(popup.popoverOpen, 'the popup is not :popover-open')
      assert.ok(Math.abs(popup.top - (trigger.bottom + 6)) <= 1, `popup top ${popup.top} is not trigger bottom ${trigger.bottom} + 6`)
      assert.ok(Math.abs(popup.left - trigger.left) <= 1, `popup left ${popup.left} is not trigger left ${trigger.left}`)
      record(`:popover-open, popup top ${popup.top.toFixed(1)} = trigger bottom ${trigger.bottom.toFixed(1)} + 6, popup left ${popup.left.toFixed(1)} = trigger left ${trigger.left.toFixed(1)}`)
      await page.evaluate(() => window.__pocClose('menu-center'))
    },
  },
  {
    axis: 'flip',
    async run(page, record) {
      await open(page, 'menu-flip')
      const popup = await geometry(page, '#menu-flip')
      const trigger = await geometry(page, '#menu-flip-trigger')
      assert.ok(popup.popoverOpen, 'the popup is not :popover-open')
      assert.ok(popup.bottom <= trigger.top + 0.5, `popup bottom ${popup.bottom} is not above the trigger top ${trigger.top}`)
      assert.ok(popup.bottom <= popup.innerHeight - 8 + 0.5, `popup bottom ${popup.bottom} overflows the viewport`)
      assert.equal(popup.side, 'top', `data-side is ${popup.side}, not top`)
      const available = trigger.top - 6 - 8
      assert.ok(Math.abs(parseFloat(popup.availableHeight) - available) <= 1, `--available-height is ${popup.availableHeight}, expected ${available}`)
      record(`flipped above the trigger (data-side ${popup.side}), popup bottom ${popup.bottom.toFixed(1)}, --available-height ${popup.availableHeight}`)
      await page.evaluate(() => window.__pocClose('menu-flip'))
    },
  },
  {
    axis: 'shift',
    async run(page, record) {
      await open(page, 'select-shift')
      const popup = await geometry(page, '#select-shift')
      const trigger = await geometry(page, '#select-shift-trigger')
      assert.ok(popup.popoverOpen, 'the popup is not :popover-open')
      assert.ok(popup.right <= popup.innerWidth - 8 + 0.5, `popup right ${popup.right} overflows the viewport width ${popup.innerWidth}`)
      assert.ok(popup.left >= 8 - 0.5, `popup left ${popup.left} is inside the padding`)
      assert.ok(popup.width >= trigger.width - 0.5, `popup width ${popup.width} is narrower than the anchor ${trigger.width} (--anchor-width is ${popup.anchorWidth})`)
      record(`popup right ${popup.right.toFixed(1)} of ${popup.innerWidth}, popup width ${popup.width.toFixed(1)} >= anchor width ${trigger.width.toFixed(1)}`)
      await page.evaluate(() => window.__pocClose('select-shift'))
    },
  },
  {
    axis: 'tooltip',
    async run(page, record) {
      await open(page, 'tooltip-popup')
      const popup = await geometry(page, '#tooltip-popup')
      const trigger = await geometry(page, '#tooltip-trigger')
      assert.ok(popup.popoverOpen, 'the tooltip is not :popover-open')
      const centered = Math.abs((popup.left + popup.right) / 2 - (trigger.left + trigger.right) / 2)
      assert.ok(centered <= 1, `the tooltip is not centered on the trigger (offset ${centered.toFixed(1)}px)`)
      assert.ok(Math.abs(popup.top - (trigger.bottom + 6)) <= 1, `the tooltip sits ${popup.top - (trigger.bottom + 6)}px off the trigger bottom`)
      assert.ok(popup.bottom <= popup.innerHeight - 8 + 0.5, `tooltip bottom ${popup.bottom} overflows the viewport`)
      record(`bottom-centered under the trigger: popup top ${popup.top.toFixed(1)} = trigger bottom ${trigger.bottom.toFixed(1)} + 6, center offset ${centered.toFixed(1)}px`)
      await page.evaluate(() => window.__pocClose('tooltip-popup'))
    },
  },
  {
    axis: 'available height',
    async run(page, record) {
      await open(page, 'menu-tall')
      const popup = await geometry(page, '#menu-tall')
      assert.ok(popup.popoverOpen, 'the popup is not :popover-open')
      assert.ok(popup.bottom <= popup.innerHeight - 8 + 0.5, `popup bottom ${popup.bottom} overflows the viewport`)
      assert.ok(Math.abs(parseFloat(popup.maxHeight) - parseFloat(popup.availableHeight)) <= 1, `computed max-height ${popup.maxHeight} is not --available-height ${popup.availableHeight}`)
      assert.ok(popup.scrollHeight > popup.clientHeight, `the popup does not scroll (${popup.scrollHeight} content in ${popup.clientHeight})`)
      record(`popup height ${popup.height.toFixed(1)} = --available-height ${popup.availableHeight}, content ${popup.scrollHeight}px scrolls`)
      await page.evaluate(() => window.__pocClose('menu-tall'))
    },
  },
  {
    axis: 'scroll',
    async run(page, record) {
      await open(page, 'menu-scroll')
      const before = await geometry(page, '#menu-scroll')
      const triggerBefore = await geometry(page, '#menu-scroll-trigger')
      await page.evaluate(() => { document.querySelector('#poc-scroller').scrollTop = 60 })
      await settled(page, '#menu-scroll', before.writes)
      const after = await geometry(page, '#menu-scroll')
      const triggerAfter = await geometry(page, '#menu-scroll-trigger')
      const scrollDelta = triggerBefore.top - triggerAfter.top
      const popupDelta = before.top - after.top
      assert.ok(Math.abs(popupDelta - scrollDelta) <= 2, `the popup moved ${popupDelta}px while the trigger moved ${scrollDelta}px`)
      assert.ok(Math.abs((after.top - triggerAfter.bottom) - 6) <= 2, `the popup is ${after.top - triggerAfter.bottom}px under the trigger after the scroll`)
      record(`popup followed the trigger: moved ${popupDelta.toFixed(1)}px on a ${scrollDelta.toFixed(1)}px scroll`)
      await page.evaluate(() => window.__pocClose('menu-scroll'))
    },
  },
  {
    axis: 'resize',
    async run(page, record) {
      await open(page, 'menu-center')
      const before = await geometry(page, '#menu-center')
      await page.setViewportSize({ width: 700, height: 500 })
      await settled(page, '#menu-center', before.writes)
      const after = await geometry(page, '#menu-center')
      assert.ok(after.right <= after.innerWidth - 8 + 0.5, `popup right ${after.right} overflows the resized viewport ${after.innerWidth}`)
      assert.ok(after.bottom <= after.innerHeight - 8 + 0.5, `popup bottom ${after.bottom} overflows the resized viewport ${after.innerHeight}`)
      assert.ok(after.writes > before.writes, 'the popup was not repositioned on resize')
      record(`repositioned in the ${after.innerWidth}x${after.innerHeight} viewport: popup right ${after.right.toFixed(1)}, bottom ${after.bottom.toFixed(1)}`)
      await page.setViewportSize({ width: 1024, height: 768 })
      await page.evaluate(() => window.__pocClose('menu-center'))
    },
  },
  {
    axis: 'cleanup',
    async run(page, record) {
      // Nothing is open. A scroll and a viewport resize must produce no write.
      const baseline = (await geometry(page, '#menu-scroll')).writes
      await page.evaluate(() => { document.querySelector('#poc-scroller').scrollTop = 0 })
      await page.setViewportSize({ width: 900, height: 700 })
      await page.setViewportSize({ width: 1024, height: 768 })
      await page.waitForTimeout(200)
      const closed = await geometry(page, '#menu-scroll')
      assert.equal(closed.writes, baseline, `a closed popup was repositioned ${closed.writes - baseline} time(s) after close`)

      // Repeated open/close cycles must not accumulate listeners: one scroll produces one batch.
      // The drain waits out the candidate's pending writes, so the batch shows the listeners of
      // the open popup only. 30 cycles make an accumulation unmistakable: a leaked listener per
      // cycle would produce about 30 writes, not the 1-2 a single listener produces.
      for (let cycle = 0; cycle < CLOSE_CYCLES; cycle += 1) {
        await page.evaluate(() => window.__pocOpen('menu-scroll'))
        await page.waitForTimeout(50)
        await page.evaluate(() => window.__pocClose('menu-scroll'))
      }
      await page.waitForTimeout(500)
      await open(page, 'menu-scroll')
      const before = await geometry(page, '#menu-scroll')
      await page.evaluate(() => { document.querySelector('#poc-scroller').scrollTop = 90 })
      await settled(page, '#menu-scroll', before.writes)
      await page.waitForTimeout(500)
      const after = await geometry(page, '#menu-scroll')
      const batch = after.writes - before.writes
      assert.ok(batch >= 1, `a scroll produced no write (${batch})`)
      assert.ok(batch <= 4, `${CLOSE_CYCLES} open/close cycles left ${batch} writes per scroll, so listeners accumulate`)
      record(`nothing open: 0 writes on scroll+resize; after ${CLOSE_CYCLES} open/close cycles: ${batch} write(s) per scroll`)
      await page.evaluate(() => window.__pocClose('menu-scroll'))
    },
  },
]

const rows = []
let failing = false
const { server, stop, origin } = await startServer()
try {
  const browser = await chromium.launch()
  try {
    for (const candidate of ['local', 'floating']) {
      const context = await browser.newContext({ viewport: { width: 1024, height: 768 } })
      const page = await context.newPage()
      const violations = []
      page.on('console', message => {
        if (message.type() === 'error') violations.push(`console: ${message.text()}`)
      })
      page.on('pageerror', error => violations.push(`pageerror: ${error}`))
      page.on('requestfailed', request => violations.push(`requestfailed: ${request.url()} ${request.failure()?.errorText}`))

      await page.goto(`${origin}/poc/poc.html?candidate=${candidate}`)
      await page.waitForFunction(() => window.__pocReady === true, null, { timeout: 5000 })
      const bootErrors = await page.evaluate(() => window.__pocErrors)
      assert.deepEqual(bootErrors, [], 'the fixture reported boot errors')

      for (const scenario of SCENARIOS) {
        let measured = ''
        try {
          await scenario.run(page, text => { measured = text })
          rows.push({ candidate, axis: scenario.axis, verdict: 'pass', measured })
        } catch (error) {
          rows.push({ candidate, axis: scenario.axis, verdict: 'FAIL', measured: String(error).split('\n')[0] })
          failing = true
        }
      }

      try {
        assert.deepEqual(violations, [])
        rows.push({ candidate, axis: 'csp', verdict: 'pass', measured: `no console error, page error or failed request; header pins the import map with 'sha256-…'` })
      } catch {
        rows.push({ candidate, axis: 'csp', verdict: 'FAIL', measured: violations.join(' | ') })
        failing = true
      }
      await context.close()
    }
  } finally {
    await browser.close()
  }
  const width = Math.max(...rows.map(row => row.axis.length), 16)
  console.log(`\nCSP: ${CSP}\n`)
  console.log(`candidate        axis${' '.repeat(width - 4)}result  measured`)
  console.log('-'.repeat(120))
  for (const row of rows) {
    console.log(`${row.candidate.padEnd(16)}${row.axis.padEnd(width)}${row.verdict.padEnd(7)}  ${row.measured}`)
  }
} finally {
  await stop()
}
if (failing) process.exitCode = 1
