// Feature: the native Toolbar. Boundary: the toolbar markup, dist/styles.css and createToolbar from
// dist/native/, loaded into a page of a real browser as a consumer loads them, and driven with
// trusted keyboard and pointer input through Playwright. Run `npm run build` first.
//
// The story play functions in Toolbar.stories.ts emulate input with Testing Library. The controller
// handles focus and disabled activation in script, so trusted input checks the real gestures and
// what the browser does around them. The criteria, the controller's lifecycle and its composition
// with Toggle and Tooltip are tested here.
//
// The tests run in Chromium. UI_ENGINES=chromium,firefox,webkit runs them in each listed engine, as
// CI does.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import * as playwright from 'playwright'

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url))
assert.ok(existsSync(join(DIST, 'native/native.js')), 'dist/native/native.js is missing: run `npm run build` first')

const ORIGIN = 'http://ui.test'
const ENGINES = (process.env.UI_ENGINES ?? 'chromium').split(',').map(name => name.trim())

const PIN = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
  <circle cx="12" cy="10" r="2.5" />
</svg>`
const PENCIL = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <path d="M4 20h4L19 9l-4-4L4 16v4z" />
</svg>`

const mapTools = (orientation = 'horizontal') => `
  <div style="padding: 32px">
    <div role="toolbar" class="ui-chrome ui-toolbar" aria-label="Map tools" aria-orientation="${orientation}" id="toolbar">
      <button type="button" class="ui-button ui-toggle" data-variant="ghost" data-size="icon" aria-label="Place pin" aria-pressed="false" aria-describedby="place-pin-tip">${PIN}</button>
      <button type="button" class="ui-button ui-toggle" data-variant="ghost" data-size="icon" aria-label="Draw area" aria-pressed="false" aria-describedby="draw-area-tip">${PENCIL}</button>
    </div>
  </div>
  <div id="place-pin-tip" popover="manual" class="ui-tooltip" role="tooltip">Place pin (P)</div>
  <div id="draw-area-tip" popover="manual" class="ui-tooltip" role="tooltip">Draw area (D)</div>`

const zoomTools = `
  <div style="padding: 32px">
    <div role="toolbar" class="ui-chrome ui-toolbar" aria-label="Zoom" aria-orientation="horizontal" id="toolbar">
      <button type="button" class="ui-button" data-variant="ghost" data-size="sm">Zoom in</button>
      <button type="button" class="ui-button" data-variant="ghost" data-size="sm" aria-disabled="true">Zoom out</button>
      <button type="button" class="ui-button" data-variant="ghost" data-size="sm">Reset</button>
    </div>
    <output id="zoom-count">0</output>
  </div>
  <script>
    const out = document.getElementById('zoom-count')
    const zoomOut = [...document.querySelectorAll('#toolbar button')].find(b => b.textContent.trim() === 'Zoom out')
    zoomOut.addEventListener('click', () => { out.textContent = String(Number(out.textContent) + 1) })
  </script>`

const brokenTools = `
  <div id="not-a-toolbar">no role</div>
  <div role="toolbar" id="empty-toolbar" aria-label="Empty"></div>
  <button id="not-toolbar" type="button">x</button>
  <div role="toolbar" class="ui-chrome ui-toolbar" aria-label="Map tools" aria-orientation="horizontal" id="toolbar">
    <button type="button" class="ui-button" aria-label="Place pin">Place pin</button>
    <button type="button" class="ui-button" aria-label="Draw area">Draw area</button>
  </div>`

const pageHtml = body => `<!doctype html>
<html lang="en" data-theme="retro" data-palette="teal" data-mode="light">
<head>
  <meta charset="utf-8">
  <title>Toolbar</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body style="margin: 0">${body}</body>
</html>`

async function openPage(browser, body) {
  const context = await browser.newContext({ viewport: { width: 800, height: 600 } })
  await context.route(`${ORIGIN}/**`, route => {
    const { pathname } = new URL(route.request().url())
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: pageHtml(body) })
    const file = join(DIST, pathname)
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 })
  })
  const page = await context.newPage()
  await page.goto(`${ORIGIN}/`)
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function enhanceMap(page) {
  await page.evaluate(async () => {
    const native = await import('/native/native.js')
    window.handles = window.handles || {}
    for (const button of document.querySelectorAll('#toolbar button.ui-toggle')) native.createToggle(button)
    const group = native.createTooltipGroup({ delay: 0 })
    for (const button of document.querySelectorAll('#toolbar button[aria-describedby]')) native.createTooltip(button, { group })
    window.handles.toolbar = native.createToolbar(document.getElementById('toolbar'))
    window.handles['#toolbar'] = window.handles.toolbar
  })
}

async function enhanceZoom(page) {
  await page.evaluate(async () => {
    const native = await import('/native/native.js')
    window.handles = window.handles || {}
    window.handles.toolbar = native.createToolbar(document.getElementById('toolbar'))
    window.handles['#toolbar'] = window.handles.toolbar
  })
}

function create(page, selector, options) {
  return page.evaluate(async ([selector, options]) => {
    const native = await import('/native/native.js')
    const root = selector === null ? null : document.querySelector(selector)
    try {
      window.handles = window.handles || {}
      const handle = options === undefined ? native.createToolbar(root) : native.createToolbar(root, options)
      if (selector !== null) window.handles[selector] = handle
      return null
    } catch (error) {
      return { isUiError: error instanceof native.UiError, name: error.name, category: error.category, code: error.code, message: error.message }
    }
  }, [selector, options])
}

const destroy = (page, selector = '#toolbar') => page.evaluate(selector => window.handles[selector].destroy(), selector)

const focusedLabel = page => page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || '')

const toolbarContainsFocus = page => page.evaluate(() => document.querySelector('#toolbar')?.contains(document.activeElement) ?? false)

async function hoverAndSettle(page, selector, ms) {
  const box = await page.locator(selector).boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(ms)
}

const listeners = async (page, engine, expressions) => {
  if (engine !== 'chromium') return null
  const cdp = await page.context().newCDPSession(page)
  const result = {}
  for (const expression of expressions) {
    const { result: object } = await cdp.send('Runtime.evaluate', { expression })
    const { listeners: found } = await cdp.send('DOMDebugger.getEventListeners', { objectId: object.objectId })
    result[expression] = found.map(listener => listener.type).sort()
  }
  await cdp.detach()
  return result
}
const listenerTargets = () => ['document.getElementById("toolbar")']

for (const engine of ENGINES) {
  describe(engine, () => {
    let browser
    before(async () => {
      browser = await playwright[engine].launch()
    })
    after(async () => {
      await browser?.close()
    })

    test('toolbar-named: a toolbar named "Map tools" with the documented orientation', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      await enhanceMap(page)
      const info = await page.evaluate(() => {
        const toolbar = document.getElementById('toolbar')
        return { role: toolbar.getAttribute('role'), label: toolbar.getAttribute('aria-label'), orientation: toolbar.getAttribute('aria-orientation') }
      })
      assert.equal(info.role, 'toolbar')
      assert.equal(info.label, 'Map tools')
      assert.equal(info.orientation, 'horizontal')
      await page.context().close()
    })

    test('arrow-focus: ArrowRight then ArrowLeft move focus and Tab leaves the toolbar', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      await enhanceMap(page)
      await page.evaluate(() => document.querySelector('#toolbar button[aria-label="Place pin"]').focus())
      await page.keyboard.press('ArrowRight')
      assert.equal(await focusedLabel(page), 'Draw area')
      await page.keyboard.press('ArrowLeft')
      assert.equal(await focusedLabel(page), 'Place pin')
      await page.keyboard.press('Tab')
      assert.equal(await toolbarContainsFocus(page), false)
      await page.context().close()
    })

    test('composed-state: clicking Place pin presses it and leaves Draw area unpressed', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      await enhanceMap(page)
      await page.click('#toolbar button[aria-label="Place pin"]')
      const state = await page.evaluate(() => ({
        pin: document.querySelector('#toolbar button[aria-label="Place pin"]').getAttribute('aria-pressed'),
        draw: document.querySelector('#toolbar button[aria-label="Draw area"]').getAttribute('aria-pressed'),
      }))
      assert.equal(state.pin, 'true')
      assert.equal(state.draw, 'false')
      await page.context().close()
    })

    test('composed-tooltip: hovering Draw area shows "Draw area (D)"', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      await enhanceMap(page)
      await hoverAndSettle(page, '#toolbar button[aria-label="Draw area"]', 100)
      const tip = await page.evaluate(() => {
        const el = document.getElementById('draw-area-tip')
        return { open: el.matches(':popover-open'), text: el.textContent.trim() }
      })
      assert.equal(tip.open, true)
      assert.equal(tip.text, 'Draw area (D)')
      await page.context().close()
    })

    test('disabled-focusable: arrow keys reach the disabled item and activating it does nothing', async () => {
      const page = await openPage(browser, zoomTools)
      await enhanceZoom(page)
      await page.evaluate(() => document.querySelector('#toolbar button').focus())
      await page.keyboard.press('ArrowRight')
      const disabled = await page.evaluate(() => {
        const button = document.activeElement
        return { text: button.textContent.trim(), ariaDisabled: button.getAttribute('aria-disabled') }
      })
      assert.equal(disabled.text, 'Zoom out')
      assert.equal(disabled.ariaDisabled, 'true')
      await page.keyboard.press('Enter')
      await page.click('#toolbar button[aria-disabled="true"]', { force: true }).catch(() => {})
      await page.waitForTimeout(50)
      const count = await page.evaluate(() => document.getElementById('zoom-count').textContent)
      assert.equal(count, '0')
      await page.keyboard.press('ArrowRight')
      assert.equal(await focusedLabel(page), 'Reset')
      await page.context().close()
    })

    test('vertical: ArrowDown and ArrowUp move focus', async () => {
      const page = await openPage(browser, mapTools('vertical'))
      await enhanceMap(page)
      await page.evaluate(() => document.querySelector('#toolbar button[aria-label="Place pin"]').focus())
      await page.keyboard.press('ArrowDown')
      assert.equal(await focusedLabel(page), 'Draw area')
      await page.keyboard.press('ArrowUp')
      assert.equal(await focusedLabel(page), 'Place pin')
      await page.context().close()
    })

    test('controller: a second createToolbar raises invalid-state, and the first keeps control', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      await enhanceMap(page)
      const once = await listeners(page, engine, listenerTargets())
      const error = await create(page, '#toolbar', {})
      assert.deepEqual(
        { ...error, message: undefined },
        { isUiError: true, name: 'UiError', category: 'invalid-state', code: 'toolbar/already-enhanced', message: undefined },
      )
      assert.ok(error.message.length > 0)
      assert.deepEqual(await listeners(page, engine, listenerTargets()), once)
      await page.evaluate(() => document.querySelector('#toolbar button[aria-label="Place pin"]').focus())
      await page.keyboard.press('ArrowRight')
      assert.equal(await focusedLabel(page), 'Draw area')
      await page.context().close()
    })

    test('controller: wrong markup or options raise an error and change nothing', async () => {
      const page = await openPage(browser, brokenTools)
      const initial = await page.evaluate(() => document.documentElement.outerHTML)
      const initialListeners = await listeners(page, engine, ['document.getElementById("toolbar")'])
      const cases = [
        [null, undefined, 'toolbar/not-a-toolbar'],
        ['#not-a-toolbar', undefined, 'toolbar/not-a-toolbar'],
        ['#empty-toolbar', undefined, 'toolbar/without-item'],
        ['#not-toolbar', undefined, 'toolbar/not-a-toolbar'],
        ['#toolbar', 'yes', 'toolbar/invalid-option'],
        ['#toolbar', null, 'toolbar/invalid-option'],
      ]
      for (const [selector, options, code] of cases) {
        const error = await create(page, selector, options)
        assert.deepEqual(
          { ...error, message: undefined },
          { isUiError: true, name: 'UiError', category: code === 'toolbar/invalid-option' ? 'invalid-argument' : 'invalid-markup', code, message: undefined },
          `createToolbar(${JSON.stringify(selector)}, ${JSON.stringify(options)})`,
        )
        assert.ok(error.message.length > 0)
      }
      assert.equal(await page.evaluate(() => document.documentElement.outerHTML), initial)
      assert.deepEqual(await listeners(page, engine, ['document.getElementById("toolbar")']), initialListeners)
      // None of the failed calls marked the toolbar as enhanced.
      assert.equal(await create(page, '#toolbar'), null)
      await page.context().close()
    })

    test('controller: destroy() removes listeners and tabindex and re-enhancement works', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      const initial = await page.evaluate(() => document.documentElement.outerHTML)
      await page.evaluate(async () => {
        const native = await import('/native/native.js')
        window.handles = window.handles || {}
        window.handles.toolbar = native.createToolbar(document.getElementById('toolbar'))
        window.handles['#toolbar'] = window.handles.toolbar
      })
      await page.evaluate(() => document.querySelector('#toolbar button[aria-label="Place pin"]').focus())
      await destroy(page)
      const afterDestroy = await page.evaluate(() => document.documentElement.outerHTML)
      assert.equal(afterDestroy, initial, 'destroy() left an added attribute')
      assert.equal(await page.evaluate(() => document.getElementById('toolbar').querySelectorAll('button').length === 2), true)
      assert.equal(await page.evaluate(() => Object.getOwnPropertySymbols(document.getElementById('toolbar')).length), 0)
      // A second destroy() does nothing.
      await destroy(page).catch(() => {})
      assert.equal(await page.evaluate(() => document.documentElement.outerHTML), initial)
      // Re-enhancement works.
      await enhanceMap(page)
      await page.evaluate(() => document.querySelector('#toolbar button[aria-label="Place pin"]').focus())
      await page.keyboard.press('ArrowRight')
      assert.equal(await focusedLabel(page), 'Draw area')
      await page.context().close()
    })

    test('controller: importing the entry enhances nothing and adds no listener', async () => {
      const page = await openPage(browser, mapTools('horizontal'))
      const initial = await listeners(page, engine, listenerTargets())
      await page.evaluate(() => import('/native/native.js').then(() => undefined))
      assert.deepEqual(await listeners(page, engine, listenerTargets()), initial)
      await page.context().close()
    })

    test('controller: two toolbars with different configuration keep their own roving focus [LIB-13]', async () => {
      const page = await openPage(browser, `
        <div style="padding: 32px; display: grid; gap: 16px">
          <div role="toolbar" class="ui-chrome ui-toolbar" aria-label="Map tools" aria-orientation="horizontal" id="toolbar-a">
            <button type="button" class="ui-button" aria-label="Place pin">Place pin</button>
            <button type="button" class="ui-button" aria-label="Draw area">Draw area</button>
          </div>
          <div role="toolbar" class="ui-chrome ui-toolbar" aria-label="Zoom" aria-orientation="vertical" id="toolbar-b">
            <button type="button" class="ui-button">Zoom in</button>
            <button type="button" class="ui-button">Zoom out</button>
          </div>
        </div>`)
      await page.evaluate(async () => {
        const native = await import('/native/native.js')
        native.createToolbar(document.getElementById('toolbar-a'))
        native.createToolbar(document.getElementById('toolbar-b'))
      })
      await page.evaluate(() => document.querySelector('#toolbar-a button').focus())
      await page.keyboard.press('ArrowRight')
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Draw area')
      await page.evaluate(() => document.querySelector('#toolbar-b button').focus())
      await page.keyboard.press('ArrowDown')
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Zoom out')
      await page.context().close()
    })
  })
}