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
| Package | `@throw-if-null/ui` 0.7.0, ESM, `UNLICENSED`, `files: [dist]`, exports `.`, `./styles.css`, `./package.json`, `sideEffects: ["*.css"]`. |
| Runtime graph | `dependencies`: `@base-ui/react` ^1.9.0 (1.9.0 installed). `peerDependencies`: `react`, `react-dom` ^19. Vite externalizes all three. |
| Registry | GitHub Packages, package visibility **private**, 7 versions (0.1.0 to 0.7.0). Repository is public. |
| Tags and releases | `v0.1.0` to `v0.7.0`, each with a GitHub release. |
| Plan's evidence table (section 2.1) | Every row holds at HEAD. |

## 2. Governance that binds the migration

Sources: `AGENTS.md`, `README.md`, `CORAL.md`, `CORAL-CONTRACT.md` (Coral 0.8.0, `app` scale, `production-baseline`
and `app-profile: library`, no exceptions, no extensions), the Coral protocols *Deciding and escalating* and
*Behavioral verification* at 0.8.0, and haddock `doc-maintenance` v0.5.0. Two consequences the plan does not state:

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

`DECISIONS.md` applies the other rules that shape the migration: dependencies (D-04), the error model (D-07), and
ambient state, global handlers and crosscuts (D-08).

## 3. Baseline checks

Local run on `93f3107`, Node 22.23.5, npm 10.9.9, Playwright 1.65.1 (Chromium already installed). CI uses Node 24.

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
screenshot capture, manual assistive-technology checks. UI-003 ([#22](https://github.com/throw-if-null/ui/issues/22))
captures the visual and rendered-DOM baselines.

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

roach imports 55 of the 62 value exports, so the "every export" row approximates its design-system cost. The default
theme downloads no font: it uses `system-ui`. D-10 in `DECISIONS.md` sets the budgets from these numbers.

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

Parsed with the TypeScript compiler over roach's `src/`. Usage per component, including the exports roach does not
use, is in [`component-inventory.md`](component-inventory.md). Findings that hold across components:

- **Consumer CSS reads a Base UI attribute**: `PinDetail.module.css` styles `.status[data-pressed]`. It also
  overrides `--ui-icon-size` locally and reads 40 semantic tokens. No consumer CSS targets `ui-*` classes.
- **No `className` function** is passed anywhere. `render` appears on `AlertDialogTrigger`, `DropdownMenuTrigger`,
  `TooltipTrigger` and `ToolbarButton`, and once on `Button` with `nativeButton={false}` to render a `<label>`.
- **Theme attributes**: `data-theme` on `<html>` in `index.html`; `useTheme` sets `data-palette` and `data-mode` on
  `<html>`; a palette preview sets `data-theme` and `data-palette` on a `<span>`.
