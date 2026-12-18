// The app-owned HTMX adapter of this fixture: it enhances the design-system controllers that htmx
// inserts, and destroys their handles before htmx removes them. It uses only htmx's documented
// hooks: htmx.onLoad (htmx:load fires for the initial body and for every node a swap inserts) and
// htmx:beforeCleanupElement, which htmx triggers on every element it removes. It installs no
// MutationObserver and no page-wide handler of its own. This file is consumer-owned example code,
// not library API (docs/framework-independent-migration.md section 5.4).
import { createDialog, createToggle, YesteryearError } from './index.js'

const controllers = [
  { kind: 'toggle', selector: 'button[aria-pressed]', create: element => createToggle(element) },
  { kind: 'dialog', selector: 'dialog', create: element => createDialog(element) },
]

const handles = new WeakMap()
const log = { ready: false, enhanced: [], destroyed: [], errors: [] }

function enhance(root) {
  for (const element of [root, ...root.querySelectorAll('*')]) {
    for (const controller of controllers) {
      if (!element.matches(controller.selector)) continue
      try {
        handles.set(element, { kind: controller.kind, handle: controller.create(element) })
        log.enhanced.push({ kind: controller.kind, id: element.id, element })
      } catch (error) {
        if (!(error instanceof YesteryearError)) throw error
        log.errors.push({ category: error.category, code: error.code, id: element.id })
      }
    }
  }
  if (root === document.body) log.ready = true
}

function destroy(element) {
  const owned = handles.get(element)
  if (owned === undefined) return
  handles.delete(element)
  owned.handle.destroy()
  log.destroyed.push({ kind: owned.kind, id: element.id, element, connected: element.isConnected })
}

htmx.onLoad(enhance)
htmx.on('htmx:beforeCleanupElement', event => destroy(event.target))

window.htmxUi = log
