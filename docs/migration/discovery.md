# Native migration: discovery report

Phase 1 evidence for the plan in [`docs/framework-independent-migration.md`](../framework-independent-migration.md),
collected 2026-11-29 at `93f3107`, before any change. It records the state found then. The decisions taken on it are
in [`DECISIONS.md`](../../DECISIONS.md) (D-01 to D-10); the backlog is the GitHub Project
[throw-if-null/ui — Native Web Migration](https://github.com/orgs/throw-if-null/projects/7);
[`component-inventory.md`](component-inventory.md) holds the parity matrix.

## 1. Repository state

| Item | Finding |
|---|---|
| HEAD | `93f3107355dc688348a0e1af73c749aad50c54c3` on `main`. Identical to the plan's reviewed snapshot: no drift. |
| Working tree | Clean, except the untracked plan file. |
| Package | `@throw-if-null/ui` 0.7.0, ESM, `UNLICENSED`, `files: [dist]`, exports `.`, `./styles.css`, `./package.json`, `sideEffects: ["*.css"]`. |
| Runtime graph | `dependencies`: `@base-ui/react` ^1.9.0 (1.9.0 installed). `peerDependencies`: `react`, `react-dom` ^19. Vite externalizes all three. |
| Registry | GitHub Packages, package visibility **private**, 7 versions (0.1.0 to 0.7.0). Repository is public. |
| Tags and releases | `v0.1.0` to `v0.7.0`, each with a GitHub release. |
| GitHub issues, PRs | No issues (open or closed). No open PRs. No milestones. Default labels only. |
| GitHub Projects | Not readable: the `gh` token lacks `read:project`/`project`. Blocker for phase 2. |
| Plans in repo | `docs/superpowers/{specs,plans}/2026-11-29-coolify-deploy*` (deploy work, done). |

## 2. Governance that binds the migration

Loaded: `AGENTS.md`, `README.md`, `CORAL.md`, `CORAL-CONTRACT.md` (Coral 0.8.0, `app` scale, `production-baseline` and
`app-profile: library`, no exceptions, no extensions), the Coral protocols *Deciding and escalating* and *Behavioral
verification* (local Coral checkout at 0.8.0, same as `targets`; the site serves them too), and haddock
`doc-maintenance` v0.5.0.

Consequences the plan does not spell out:

1. **This migration is a contract change, not a feature replacement.** The behavioral-verification protocol's
   replacement check reruns the reference acceptance tests unedited at the same boundary. Here the boundary itself
   changes: React props become HTML markup, CSS and DOM controllers. The protocol says replacing the shape of a
   published surface "is a contract change. It goes through the change process". So every ported story is a proposed
   change of expected behavior: the criterion text and the test diff land together, after the maintainer approves
   them. The agent must not edit a story to make a native implementation pass.
2. **Two kinds of existing criteria.** Assertions on the rendered DOM and the accessibility tree (roles, names,
   `aria-pressed`, focus, visibility, computed colors) survive the boundary change: only their Given (how the story
   renders) changes. Assertions on React callbacks (`onClick`, `onPressedChange(true, …)`, `onClose`, `onDelete`)
   must be restated against the new boundary (native events, controller events).
3. **Decision log.** The protocol records human decisions in `DECISIONS.md` at the project root (append-only, fields
   Date, Decision, Reason, Decided by, Revisit when). The repository has none and no ADR convention. The plan's
   "ADRs" map to entries in that log. A human writes them. An agent may draft one when asked.
4. **Error model.** `[ERR-1]` and `[LIB-8]` require one declared error model per published package. The README states
   the package raises no errors of its own and declares no model, which holds while it only wraps Base UI. A
   controller that validates markup raises, so the model must exist before the first controller. Human-owned.
5. **No ambient state** (`[LIB-3]`), **no global handlers** (`[LIB-5]`), **no generic buckets** (`[BUCKET-1]`),
   **crosscuts only for must-not-diverge invariants** (`[XCUT-1]`), **two independently constructed instances in
   tests** (`[LIB-13]`). `DECISIONS.md` D-08 records how they constrain controller lifecycle.
6. **New dependencies are human-owned**, development ones included (`@storybook/html-vite`, a positioning library).

## 3. Baseline checks

Local run on `93f3107`, Node 22.23.5, npm 10.9.9, Playwright 1.65.1 (Chromium already installed). CI uses Node 24.
The log is in the session scratchpad, not in the repository.

| Command | Exit | Time | Result |
|---|---|---|---|
| `npm ci` | 0 | 3 s | Lockfile install. `npm ls` before it listed 5 extraneous wasm packages; `npm ci` removed them. |
| `npm run lint` | 0 | 3 s | Clean. |
| `npm run typecheck` | 0 | 3 s | Clean. |
| `npm run build` | 0 | 2 s | `dist/index.js` 16.4 KB, `dist/index.d.ts`, `dist/styles.css` 32.3 KB, 36 font files and 2 OFL licenses. |
| `npm test` | 0 | 13 s | 24 test files, 52 tests: every story in Chromium with the a11y check against `<body>`. |
| `npm run test:deploy` | 0 | 11 s | Deploy script tests against the HTTP stub. |
| `npm run build-storybook` | 0 | 4 s | Builds `storybook-static`. One chunk-size warning. |

Not run: `deploy/image.test.mjs` (needs the image; runs in the CI deploy job), release and rollback workflows,
screenshot capture, manual assistive-technology checks. Visual and rendered-DOM baselines are backlog item UI-003.

## 4. Payload baseline

Measured with the repository's own Vite 8 and `@vitejs/plugin-react`, production mode, minified, `gzip -9`. The
fixtures import `src/index.ts` and render one element with `react-dom/client`.

| Scenario | Minified | gzip |
|---|---:|---:|
| React + React DOM, no design system | 218.0 KB | 67.1 KB |
| Same + `Button` | 226.3 KB | 70.1 KB |
| Same + every export (keeps all of Base UI that the package reaches) | 464.9 KB | 148.0 KB |
| Design system increment, every export | 246.9 KB | **80.9 KB** |
| `dist/styles.css` (tokens, both themes, all components, 36 `@font-face` rules) | 32.3 KB | **5.1 KB** |
| Retro fonts a Latin page downloads (4 × `*-latin-*.woff2`) | 80.1 KB | (already compressed) |
| All shipped font files | 250 KB woff + 215 KB woff2 | |

The roach consumer imports 55 of the 62 value exports, so the "every export" row approximates its design-system cost.
The default theme downloads no font: it uses `system-ui`.

Implications for the plan's budget table (section 8.1): the complete stylesheet is already 5.1 KB gzip, far under the
proposed 18 KiB ceiling, so that ceiling would not catch a regression. The JS target of ≤ 10 KB for common
interactive behavior compares with 80.9 KB today.

## 5. Consumers

| Consumer | Evidence | Status |
|---|---|---|
| `throw-if-null/roach` (`main` at `c28dfdd`) | `package.json` depends on `@throw-if-null/ui` `^0.7.0`; `src/index.css` imports `styles.css`; `<html data-theme="retro">`. | **Confirmed.** Only consumer found. |
| Local `~/gh/tin/roach` checkout | Stale: predates the package and uses its own shadcn/Base UI copies. | Do not use as evidence. |
| Other organization repositories | `gh search code` finds the package only in `ui` and `roach`. `molecular` (Go) has no web UI, templ or HTMX yet. `hoki`, `orfe`, `shad`, `coral` do not use it. | No other consumer. |
| Go/templ, HTMX, static HTML consumers | None exists. | The HTMX and static fixtures are synthetic. |
| Consumers outside the organization | The package is private, so only accounts with org package access can install it. Download counts are not exposed. | Unknown, unlikely. |

`^0.7.0` resolves to `>=0.7.0 <0.8.0`, so neither a 0.8.0 nor a 1.0.0 release reaches roach without an edit to
roach.

### How roach uses the package

Parsed with the TypeScript compiler over roach's `src/` (props listed per component in `component-inventory.md`).
Findings that change the plan:

- **Unused exports**: `DialogClose`, `DialogDescription`, `DialogTrigger`, `SheetClose`, `SheetDescription`,
  `SheetFooter`, `SheetTrigger`. Dialogs, alert dialogs and sheets are always controlled with `open` and
  `onOpenChange`.
- **Slider is single-thumb only** (`value={[n]}`). No consumer uses multiple thumbs.
- **ToggleGroup is always single-selection** (no `multiple`), controlled, sometimes with an empty value
  (`[]`), and once `disabled` as a group.
- **Toast is used only for errors**: `{ type: 'error', priority: 'high', timeout: 0 }`. Two `ToastProvider` roots
  (the app and the share page). No timed, swiped or limited toasts in use.
- **Select** is controlled with string values, uses `items`, `align="end"`, `showIcon={false}`, and **rich item
  content** (color swatches in `AreaColorSelect`). A native `<select>` cannot render swatches outside Chromium's
  customizable select, so roach parity needs a custom listbox.
- **`<Button nativeButton={false} render={<label />}>`** styles a file-picker `<label>` as a button, with
  `disabled`. The native contract must support `.ui-button` on a non-button element, including its disabled look.
- **Composition three deep**: `TooltipTrigger render={<ToolbarButton render={<Toggle …/>} />}`. In native markup this
  is one `<button>` that three behaviors touch: pressed state, toolbar roving focus, tooltip description.
- **`ToolbarButton disabled`**: Base UI keeps disabled toolbar items focusable. To be confirmed by the DOM capture.
- **Consumer CSS reads a Base UI attribute**: `PinDetail.module.css` styles `.status[data-pressed]`. It also
  overrides `--ui-icon-size` locally and reads 40 semantic tokens. No consumer CSS targets `ui-*` classes.
- **No `className` function** is passed anywhere. `render` is used on triggers only.
- Theme attributes: `data-theme` on `<html>` in `index.html`; `useTheme` sets `data-palette` and `data-mode` on
  `<html>`; a palette preview sets `data-theme`/`data-palette` on a `<span>`.

## 6. Reconciliation with the plan

| Plan statement | Finding | Effect |
|---|---|---|
| 22 component directories, InputGroup colocated | Confirmed: 22 directories, 62 value and 69 type exports, 14 Base UI modules (`dialog` twice: Dialog, Sheet). | None. |
| Repository evidence table (2.1) | Every row confirmed at HEAD. | None. |
| "Package visibility/access is not verified" | Verified: private package, public repository, `UNLICENSED`. | Keep registry; licensing stays a maintainer decision. |
| "Determine actual downstream use" | Done (section 5). | Scope changes below. |
| UI-036 multi-thumb Slider, P1/L | No consumer uses it. | Propose explicit deferral to P2 (D-05). |
| UI-039 Toast, generic L | Consumer uses error toasts only. Base UI also provides swipe, limit 3, F6 region focus. | Propose parity boundary (D-05); split into two issues. |
| UI-015 Button | Misses the `render={<label />}` pattern and disabled non-button elements. | Added to criteria. |
| Migration guide (UI-044) | Misses consumer CSS that reads `[data-pressed]`. | Added to criteria. |
| "Concise ADRs using existing repository conventions" | No ADR convention exists. Coral defines `DECISIONS.md`. | Decisions go to `DECISIONS.md`. |
| UI-004 one approval issue for many ADRs | The protocol asks for one record per decision. | Split into decision issues with precise blocking edges. |
| UI-014 "evaluate HTML Storybook" | `@storybook/html-vite` is not installed. Adding it is a new dependency, which is human-owned. | Decision D-09 before UI-014. |
| Module-level `WeakMap` forbidden | Agreed. A DOM-attribute marker also fails: HTMX history snapshots serialize attributes, so a restored element would look enhanced without listeners. | D-08 recommends a non-enumerable property keyed by a registered symbol. |
| Budget table (8.1) | Measured CSS is 5.1 KB gzip. | D-10 proposes budgets from measurements. |
| Cutover issues | No issue removes React and Base UI from `main`, or updates `AGENTS.md`, whose rules name `<Name>.tsx` and React. | UI-053 now owns the cutover change explicitly. |
| GitHub Project creation | Token lacks the `project` scope. | Blocker; the maintainer runs `gh auth refresh -s project`. |

## 7. Base UI behavior the package relies on

Base UI provides more than the CSS hooks. Each item below is behavior the native implementation must provide,
approve as a difference, or drop as unused. Details per component are in `component-inventory.md`.

- **Overlay mechanics**: portals to `<body>`, modal focus trap, initial focus, focus return, outside-click dismissal
  (Dialog, Sheet, menus, select; not AlertDialog), page scroll lock, nested-overlay Escape ordering.
- **Positioning**: `side`/`align`/`sideOffset`/`alignOffset`, flip and shift on collision, and the CSS variables
  `--available-height`, `--anchor-width`, `--transform-origin`.
- **Transition states**: `data-starting-style` and `data-ending-style` keep an element mounted until its exit
  transition ends (8 CSS rule sites).
- **Composite keyboard**: menu and listbox navigation and typeahead, toolbar roving focus, toggle-group selection.
- **Form integration**: Select and Slider render hidden inputs; Input integrates with Base UI Field.
- **Toast**: a manager with timers, a limit of 3 (`data-limited`), swipe dismissal, a hidden `role="alert"` region
  for high-priority toasts, F6 focus of the viewport, `role="dialog"` on each toast.
- **ScrollArea**: overlay scrollbar shown on hover or scroll, thumb size and position.

## 8. Unknowns

| Unknown | Who resolves | Blocks |
|---|---|---|
| Browser floor of roach's users and of future consumers | Maintainer (D-02) | UI-016 onward |
| Screen readers and real devices available for manual checks | Maintainer | UI-051 |
| Whether and when roach migrates to the native release | Maintainer (D-03) | UI-046, UI-055 |
| Rendered DOM of every story state (Base UI attributes, focusability of disabled toolbar items) | UI-003 | UI-012 |
| Screenshot baselines for default and the ten retro combinations | UI-003 | Component visual parity |
| Current maintenance, license and vanilla-DOM support of the candidate libraries in plan 6.2 | UI-029 | Select, menu, tooltip positioning |
| Browser support of anchor positioning, invoker commands, `closedby`, `field-sizing`, customizable select at the chosen floor | UI-005 | Feature choices |
