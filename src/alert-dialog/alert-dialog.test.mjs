// Feature: the native AlertDialog. Boundary: the dialog markup, dist/styles.css and
// createAlertDialog from dist/native/, loaded into a page of a real browser as a consumer loads
// them, and driven with trusted keyboard and pointer input through Playwright. Run
// `npm run build` first; the browsers are Playwright's (`npx playwright install chromium`).
//
// The story play functions in AlertDialog.stories.ts emulate input with Testing Library, which the
// browser does not treat as user input: an emulated Escape closes no dialog, and an emulated click
// reaches the dialog even where a real one is stopped by the top layer. The criteria that need
// trusted input, the controller's lifecycle, and the behavior that depends on the engine are
// tested here.
//
// The tests run in Chromium. UI_ENGINES=chromium,firefox,webkit runs them in each listed engine, as CI
// does.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import * as playwright from 'playwright'

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url))
assert.ok(existsSync(join(DIST, 'native/native.js')), 'dist/native/native.js is missing: run `npm run build` first')

const ORIGIN = 'http://ui.test'
const ENGINES = (process.env.UI_ENGINES ?? 'chromium').split(',').map(name => name.trim())

// The markup of the AlertDialog stories. The footer's submit buttons carry `value="cancel"` and
// `value="confirm"`, so the dialog's `returnValue` reports which one the user activated.
const deleteDialog = (id, { title = 'Delete this house?', description = 'Red house and its log are deleted for all users.' } = {}) => `
  <button type="button" class="ui-button" data-variant="danger" commandfor="${id}" command="show-modal">Open ${id}</button>
  <dialog role="alertdialog" class="ui-chrome ui-alert-dialog" id="${id}" aria-labelledby="${id}-title" aria-describedby="${id}-description">
    <div class="ui-chrome-titlebar ui-alert-dialog-header">
      <h2 class="ui-chrome-title" id="${id}-title">${title}</h2>
    </div>
    <p class="ui-alert-dialog-description" id="${id}-description">${description}</p>
    <form method="dialog">
      <div class="ui-alert-dialog-footer">
        <button class="ui-button" data-variant="secondary" value="cancel">Cancel</button>
        <button class="ui-button" data-variant="danger" value="confirm">Delete</button>
      </div>
    </form>
  </dialog>`

// A dialog without the alertdialog role, for the markup check.
const plainDialog = `
  <dialog class="ui-chrome ui-dialog" id="plain" aria-label="Plain">
    <form method="dialog"><button class="ui-button">Cancel</button></form>
  </dialog>`

// Playwright's browsers support invoker commands, so a trigger would open its dialog without the
// controller. Unless `invokerCommands` is set, the page cancels the `command` event, which leaves
// only the controller to open the dialog, as in the browsers at the support floor (Chrome 130,
// Firefox 132, Safari 18.2), which have no invoker commands.
const pageHtml = (body, { invokerCommands }) => `<!doctype html>
<html lang="en" data-theme="retro" data-palette="teal" data-mode="light">
<head>
  <meta charset="utf-8">
  <title>Alert dialog</title>
  <link rel="stylesheet" href="/styles.css">
  <script>
    ${invokerCommands ? '' : "document.addEventListener('command', event => event.preventDefault(), { capture: true })"}
    window.closeEvents = 0
    window.cancelEvents = 0
    window.confirms = 0
    document.addEventListener('close', event => {
      window.closeEvents++
      if (event.target.returnValue === 'confirm') window.confirms++
    }, { capture: true })
    document.addEventListener('cancel', () => window.cancelEvents++, { capture: true })
  </script>
</head>
<body style="margin: 0">${body}</body>
</html>`

// Serves `body` at the origin's root and the build output beside it.
async function openPage(browser, body, { invokerCommands = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 800, height: 600 } })
  await context.route(`${ORIGIN}/**`, route => {
    const { pathname } = new URL(route.request().url())
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: pageHtml(body, { invokerCommands }) })
    const file = join(DIST, pathname)
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 })
  })
  const page = await context.newPage()
  await page.goto(`${ORIGIN}/`)
  await page.evaluate(() => document.fonts.ready)
  return page
}

// Creates a controller in the page and keeps its handle as window.handles[selector]. Returns the
// UiError it raises, as plain data, or null.
function create(page, selector) {
  return page.evaluate(async selector => {
    const { createAlertDialog, UiError } = await import('/native/native.js')
    const element = selector === null ? null : document.querySelector(selector)
    try {
      window.handles ??= {}
      window.handles[selector] = createAlertDialog(element)
      return null
    } catch (error) {
      return { isUiError: error instanceof UiError, name: error.name, category: error.category, code: error.code, message: error.message }
    }
  }, selector)
}

const destroy = (page, selector) => page.evaluate(selector => window.handles[selector].destroy(), selector)
const box = (page, selector) => page.evaluate(selector => document.querySelector(selector).getBoundingClientRect().toJSON(), selector)

// Whether the dialog is open, once it has had up to a second to reach `expected`.
async function isOpen(page, id, expected) {
  await page.waitForFunction(([id, open]) => document.getElementById(id).open === open, [id, expected], { timeout: 1000 })
    .catch(() => {})
  return page.evaluate(id => document.getElementById(id).open, id)
}

// The id of the focused element, or its text if it has no id.
const focused = page => page.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim())

// The dialog fires `close` in a task after it closes, so the page's counters are read once the
// event has fired, or after a second at the latest.
async function closeSettled(page, count) {
  await page.waitForFunction(expected => window.closeEvents >= expected, count, { timeout: 1000 }).catch(() => {})
  return page.evaluate(() => window.closeEvents)
}

// Clicks the point of the viewport that lies outside every open dialog: the bottom-left corner.
const clickBackdrop = page => page.mouse.click(10, 590)

// The serialized document: attributes and elements a controller adds show here.
const html = page => page.evaluate(() => document.documentElement.outerHTML)

// The event types of the listeners on each target, read through the Chrome DevTools Protocol.
// Chromium only; elsewhere null.
async function listeners(page, engine, expressions) {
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

const listenerTargets = id => ['window', 'document', `document.getElementById('${id}')`, `document.querySelector('[commandfor="${id}"]')`]

for (const engine of ENGINES) {
  describe(engine, () => {
    let browser
    before(async () => {
      browser = await playwright[engine].launch()
    })
    after(async () => {
      await browser?.close()
    })

    test('alertdialog-named: the trigger opens an alert dialog named "Delete this house?" with its description', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      assert.equal(await create(page, '#house'), null)
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)

      // The accessible name comes from the title, the accessible description from the description.
      await page.getByRole('alertdialog', { name: 'Delete this house?' }).waitFor({ timeout: 1000 })
      const named = await page.evaluate(() => {
        const dialog = document.getElementById('house')
        return {
          role: dialog.getAttribute('role'),
          describedBy: dialog.getAttribute('aria-describedby'),
          description: document.getElementById('house-description')?.textContent?.trim(),
        }
      })
      assert.equal(named.role, 'alertdialog')
      assert.equal(named.describedBy, 'house-description')
      assert.equal(named.description, 'Red house and its log are deleted for all users.')
      await page.context().close()
    })

    test('safe-initial-focus: focus is on Cancel, with a click and with the keyboard', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      await create(page, '#house')

      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)
      assert.equal(await focused(page), 'Cancel')
      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await focused(page), 'Open house')

      // With the keyboard: Enter on the focused trigger opens it, and the focus lands on Cancel again.
      await page.getByRole('button', { name: 'Open house' }).focus()
      await page.keyboard.press('Enter')
      assert.equal(await isOpen(page, 'house', true), true)
      assert.equal(await focused(page), 'Cancel')
      await page.context().close()
    })

    test('cancel-no-action: activating Cancel closes it with returnValue "cancel" and runs no deletion', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      await create(page, '#house')

      await page.getByRole('button', { name: 'Open house' }).click()
      await page.getByRole('button', { name: 'Cancel' }).click()
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await page.evaluate(() => document.getElementById('house').returnValue), 'cancel')
      assert.equal(await closeSettled(page, 1), 1)
      assert.equal(await page.evaluate(() => window.confirms), 0)
      assert.equal(await focused(page), 'Open house')

      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await focused(page), 'Cancel')
      await page.keyboard.press('Enter')
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await page.evaluate(() => document.getElementById('house').returnValue), 'cancel')
      assert.equal(await page.evaluate(() => window.confirms), 0)
      await page.context().close()
    })

    test('confirm-once: activating Delete closes it with returnValue "confirm", and a close listener acting on confirm runs once', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      await create(page, '#house')

      await page.getByRole('button', { name: 'Open house' }).click()
      await page.getByRole('button', { name: 'Delete' }).click()
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await page.evaluate(() => document.getElementById('house').returnValue), 'confirm')
      assert.equal(await closeSettled(page, 1), 1)
      assert.equal(await page.evaluate(() => window.confirms), 1)
      assert.equal(await page.evaluate(() => window.cancelEvents), 0)

      // The keyboard reaches the confirm button too: Tab moves from Cancel to Delete, and Space
      // activates it. Each activation closes the dialog once.
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await focused(page), 'Cancel')
      await page.keyboard.press('Tab')
      assert.equal(await focused(page), 'Delete')
      await page.keyboard.press('Space')
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await page.evaluate(() => document.getElementById('house').returnValue), 'confirm')
      assert.equal(await closeSettled(page, 2), 2)
      assert.equal(await page.evaluate(() => window.confirms), 2)
      await page.context().close()
    })

    test('escape-closes-no-action: Escape closes it without the confirm action', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      await create(page, '#house')
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)

      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false)
      assert.notEqual(await page.evaluate(() => document.getElementById('house').returnValue), 'confirm')
      assert.equal(await closeSettled(page, 1), 1)
      assert.equal(await page.evaluate(() => window.confirms), 0)
      assert.equal(await focused(page), 'Open house')
      await page.context().close()
    })

    test('no-backdrop-dismiss: a click on the backdrop, a click on the padding and a press that straddles the edge leave it open', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      await create(page, '#house')
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)

      await clickBackdrop(page)
      assert.equal(await isOpen(page, 'house', false), true, 'a click on the backdrop closed it')

      const dialog = await box(page, '#house')
      await page.mouse.click(dialog.left + 4, dialog.bottom - 4)
      assert.equal(await isOpen(page, 'house', false), true, "a click on the dialog's padding closed it")

      const cancel = await box(page, `#house [value="cancel"]`)
      await page.mouse.move(cancel.x + cancel.width / 2, cancel.y + cancel.height / 2)
      await page.mouse.down()
      await page.mouse.move(10, 590)
      await page.mouse.up()
      assert.equal(await isOpen(page, 'house', false), true, 'a press inside released on the backdrop closed it')

      await page.mouse.move(10, 590)
      await page.mouse.down()
      await page.mouse.move(dialog.left + 4, dialog.bottom - 4)
      await page.mouse.up()
      assert.equal(await isOpen(page, 'house', false), true, 'a press on the backdrop released inside closed it')

      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await closeSettled(page, 1), 1, 'only the Escape closed it')
      assert.equal(await page.evaluate(() => window.cancelEvents), 1, 'the Escape asked to close; the backdrop clicks did not')
      await page.context().close()
    })

    test('controller: importing the entry enhances no dialog and adds no listener', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      const initial = await listeners(page, engine, listenerTargets('house'))
      await page.evaluate(() => import('/native/native.js').then(() => undefined))
      assert.deepEqual(await listeners(page, engine, listenerTargets('house')), initial)

      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), false)
      await page.context().close()
    })

    test('controller: two alert dialogs on one page keep their own state [LIB-13]', async () => {
      const page = await openPage(browser, deleteDialog('house') + deleteDialog('boat', { title: 'Delete this boat?' }))
      assert.equal(await create(page, '#house'), null)
      assert.equal(await create(page, '#boat'), null)

      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)
      assert.equal(await isOpen(page, 'boat', false), false)
      await page.locator('#house').getByRole('button', { name: 'Delete' }).click()
      assert.equal(await isOpen(page, 'house', false), false)
      assert.equal(await page.evaluate(() => document.getElementById('house').returnValue), 'confirm')
      assert.equal(await closeSettled(page, 1), 1)
      assert.equal(await page.evaluate(() => window.confirms), 1)

      await page.getByRole('button', { name: 'Open boat' }).click()
      assert.equal(await isOpen(page, 'boat', true), true)
      assert.equal(await isOpen(page, 'house', false), false)
      await page.locator('#boat').getByRole('button', { name: 'Cancel' }).click()
      assert.equal(await isOpen(page, 'boat', false), false)
      assert.equal(await page.evaluate(() => document.getElementById('boat').returnValue), 'cancel')
      assert.equal(await closeSettled(page, 2), 2)
      assert.equal(await page.evaluate(() => window.confirms), 1, "the boat dialog ran the house dialog's listener")

      // Destroying one handle leaves the other controller working, and each dialog can be
      // enhanced again. Two instances, no shared state between them.
      await destroy(page, '#house')
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), false, 'the destroyed house controller opened its dialog')
      await page.getByRole('button', { name: 'Open boat' }).click()
      assert.equal(await isOpen(page, 'boat', true), true)
      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'boat', false), false)
      await destroy(page, '#boat')
      assert.equal(await create(page, '#house'), null)
      assert.equal(await create(page, '#boat'), null)
      await page.context().close()
    })

    test('controller: a second createAlertDialog on the same dialog raises invalid-state', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      await create(page, '#house')
      const once = await listeners(page, engine, listenerTargets('house'))

      const error = await create(page, '#house')
      assert.deepEqual(
        { ...error, message: undefined },
        { isUiError: true, name: 'UiError', category: 'invalid-state', code: 'alert-dialog/already-enhanced', message: undefined },
      )
      assert.ok(error.message.length > 0)
      assert.deepEqual(await listeners(page, engine, listenerTargets('house')), once)

      // The first controller keeps working.
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)
      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false)
      await page.context().close()
    })

    test('controller: wrong markup raises an error and changes nothing', async () => {
      const page = await openPage(browser, deleteDialog('house') + plainDialog)
      const initial = await html(page)
      const initialListeners = await listeners(page, engine, listenerTargets('house'))

      for (const selector of [null, '.ui-alert-dialog-description']) {
        const error = await create(page, selector)
        assert.deepEqual(
          { ...error, message: undefined },
          { isUiError: true, name: 'UiError', category: 'invalid-markup', code: 'alert-dialog/not-a-dialog', message: undefined },
          `createAlertDialog(${selector})`,
        )
        assert.ok(error.message.length > 0)
      }
      const error = await create(page, '#plain')
      assert.deepEqual(
        { ...error, message: undefined },
        { isUiError: true, name: 'UiError', category: 'invalid-markup', code: 'alert-dialog/not-an-alert-dialog', message: undefined },
      )
      assert.ok(error.message.length > 0)

      assert.equal(await html(page), initial)
      assert.deepEqual(await listeners(page, engine, listenerTargets('house')), initialListeners)

      // None of the failed calls marked the dialog as enhanced.
      assert.equal(await create(page, '#house'), null)
      await page.context().close()
    })

    test('controller: destroy() removes what the controller added, and the dialog can be enhanced again', async () => {
      const page = await openPage(browser, deleteDialog('house'))
      const initial = await html(page)
      const initialListeners = await listeners(page, engine, listenerTargets('house'))

      await create(page, '#house')
      assert.equal(await html(page), initial, 'the controller added an attribute or an element')
      await destroy(page, '#house')
      assert.deepEqual(await listeners(page, engine, listenerTargets('house')), initialListeners)
      assert.equal(await html(page), initial)
      assert.equal(await page.evaluate(() => Object.getOwnPropertySymbols(document.getElementById('house')).length), 0)

      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), false, 'the trigger opened the dialog after destroy()')
      await page.evaluate(() => document.getElementById('house').showModal())
      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false, "Escape closed the dialog after destroy()")

      // A second destroy() does nothing, and destroy() leaves an open dialog open.
      await destroy(page, '#house')
      await page.evaluate(() => document.getElementById('house').showModal())
      await destroy(page, '#house')
      assert.equal(await isOpen(page, 'house', true), true)
      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false)

      await page.evaluate(() => { window.destroyed = window.handles['#house'] })
      assert.equal(await create(page, '#house'), null)
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)
      await page.keyboard.press('Escape')
      assert.equal(await isOpen(page, 'house', false), false)

      // The handle of the destroyed controller leaves the new controller as it is.
      await page.evaluate(() => window.destroyed.destroy())
      assert.equal((await create(page, '#house'))?.code, 'alert-dialog/already-enhanced')
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)
      await page.context().close()
    })

    test("controller: it finds the triggers in the dialog's shadow root", async () => {
      const page = await openPage(browser, '<div id="host"></div>')
      // The `command` event does not leave the shadow root, so the root cancels it itself.
      await page.evaluate(markup => {
        const root = document.getElementById('host').attachShadow({ mode: 'open' })
        root.addEventListener('command', event => event.preventDefault(), { capture: true })
        root.innerHTML = markup
      }, deleteDialog('house'))
      const isOpenInRoot = () => page.evaluate(() => document.getElementById('host').shadowRoot.getElementById('house').open)
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpenInRoot(), false)

      const error = await page.evaluate(async () => {
        const { createAlertDialog } = await import('/native/native.js')
        try {
          createAlertDialog(document.getElementById('host').shadowRoot.getElementById('house'))
          return null
        } catch (error) {
          return error.message
        }
      })
      assert.equal(error, null)

      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpenInRoot(), true)
      await page.context().close()
    })

    test('controller: only a show-modal button for the dialog opens it', async () => {
      const page = await openPage(browser, `
        <button type="button" class="ui-button" commandfor="house" command="close">Close command</button>
        <button type="button" class="ui-button" commandfor="other" command="show-modal">Other dialog</button>
        <button type="button" class="ui-button" commandfor="house">No command</button>
        ${deleteDialog('house')}`)
      await create(page, '#house')
      for (const name of ['Close command', 'Other dialog', 'No command']) {
        await page.getByRole('button', { name }).click()
        assert.equal(await isOpen(page, 'house', false), false, name)
      }
      // The command keyword is matched without regard to case, as the browser matches it.
      await page.evaluate(() => document.querySelector('[commandfor="house"][command="show-modal"]').setAttribute('command', 'Show-Modal'))
      await destroy(page, '#house')
      await create(page, '#house')
      await page.getByRole('button', { name: 'Open house' }).click()
      assert.equal(await isOpen(page, 'house', true), true)
      await page.context().close()
    })

    test('invoker commands open the dialog without the controller, and with it nothing fails', async t => {
      const page = await openPage(browser, deleteDialog('house') + deleteDialog('enhanced'), { invokerCommands: true })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      if (!await page.evaluate(() => 'commandForElement' in HTMLButtonElement.prototype)) {
        t.skip(`${engine} ${browser.version()} has no invoker commands`)
      } else {
        await page.getByRole('button', { name: 'Open house' }).click()
        assert.equal(await isOpen(page, 'house', true), true)
        assert.equal(await page.evaluate(() => document.getElementById('house').matches(':modal')), true)
        await page.keyboard.press('Escape')
        assert.equal(await isOpen(page, 'house', false), false)

        // The controller opens the dialog first; the browser's showModal() then finds it open.
        await create(page, '#enhanced')
        await page.getByRole('button', { name: 'Open enhanced' }).click()
        assert.equal(await isOpen(page, 'enhanced', true), true)
        assert.equal(await focused(page), 'Cancel')
        assert.deepEqual(errors, [])
      }
      await page.context().close()
    })
  })
}

test('controller: the controller module sets no timer', () => {
  const source = readFileSync(join(DIST, 'native/alert-dialog/alert-dialog.js'), 'utf8')
  assert.doesNotMatch(source, /\b(setTimeout|setInterval|requestAnimationFrame|requestIdleCallback)\b/)
})
