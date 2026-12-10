# HTMX consumer fixture

A fixture that proves the native controllers live through HTMX fragment swaps
(`docs/framework-independent-migration.md` section 5.4, issue UI-041). It covers each controller
family as it lands; today that is Toggle and Dialog, the two controllers in `src/native.ts`.

## What it proves

- **swap-enhances**: an inner, outer or out-of-band swap inserts components, and the app-owned
  adapter enhances each exactly once, with no `invalid-state` error. The inner swap keeps a parent
  whose controlled descendants change; the outer swap replaces a container holding a Dialog and its
  trigger; the out-of-band swap replaces a widget in place.
- **cleanup-destroys**: a swap removes enhanced elements only after their handles are destroyed.
  The destroyed toggle ignores clicks and dispatches no `ui:toggle-change`; the destroyed dialog
  does not open through its trigger.
- **history-restore**: navigating back to a htmx snapshot restores fresh elements that are enhanced
  again, carry the snapshot's state, work, and raise no `invalid-state` error. The mark of a
  controller is a property of the element object, not an attribute, so a snapshot does not carry it
  ([D-08](../../docs/decisions/D-08-controller-lifecycle-and-ownership.md)).

The test is `htmx.test.mjs`. It pins htmx.org to an exact version and asserts that the page really
runs that version, because the adapter's hooks are verified against the pinned version's source.

## The adapter

`adapter.js` is consumer-owned example code, not library API. The library never imports HTMX; the
app owns the requests, the returned HTML and the enhancement. The adapter uses only htmx's
documented hooks:

- `htmx.onLoad` — `htmx:load` fires for the initial body and for every node a swap inserts, so the
  same path enhances the initial page and every fragment.
- `htmx:beforeCleanupElement` — htmx triggers it on every element it removes, so destroying on it
  destroys handles before removal.

The adapter installs no MutationObserver and no page-wide handler of its own. The pages load both
scripts from the head, so the body carries no script tags and a history snapshot restores without
re-executing anything.

## Run it

```bash
npm run build          # the fixture imports dist/native/
npx playwright install chromium
node --test examples/htmx/htmx.test.mjs
```

`npm run test:native` runs the fixture test too, after the build, as CI does.
`UI_ENGINES=chromium,firefox,webkit` runs it in the three engines.

## Files

| File | What it is |
|---|---|
| `index.html` | The fixture page: a toggle, a dialog with its trigger and an out-of-band widget, and the four htmx buttons |
| `fragment-toggle.html`, `fragment-dialog.html`, `fragment-oob.html` | The server-returned fragments |
| `page2.html` | The fragment the `hx-push-url` navigation loads |
| `adapter.js` | The app-owned adapter |
| `htmx.test.mjs` | The lifecycle test |

The test serves this folder, `dist/` and the pinned htmx.org from the non-root path `/ui/` of a
local HTTP server, the way `src/consumer/consumer.test.mjs` does.
