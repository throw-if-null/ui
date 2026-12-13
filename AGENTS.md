# AGENTS.md

## Project overview

`@throw-if-null/ui` is a design system package: CSS design tokens, themes, and React components on
Base UI. `README.md` describes the public contract and how consumers install and use the package.

Layout:

- `src/index.ts`: the public export list.
- `src/native.ts`: the staging entry of the framework-free API, which replaces the React API in 1.0.0
  (`DECISIONS.md` D-03). `npm run build` writes it to `dist/native/`, one module per source module,
  outside `exports` and the published tarball. Native modules are the `.ts` files it imports: no JSX,
  no React or Base UI, and relative imports end in `.js`. The `*.test.mjs` files beside them test
  `dist/native/` with `node --test`. Every native controller follows `docs/controller-lifecycle.md`.
  `docs/native-contract.md` lists what the native markup keeps from 0.7 and holds the template of a
  native component's documentation.
- `src/ui-error/`: the crosscut `UiError`, the error model of the native API (`DECISIONS.md` D-07).
- `src/styles.css`: the package stylesheet. It imports every CSS file into the cascade layer `ui`.
- `src/tokens/`: palette and semantic tokens with default-theme values.
- `src/themes/`: one file per theme, overriding semantic tokens under `[data-theme="<name>"]`.
- `src/<component>/`: one folder per component: `<Name>.tsx`, `<name>.css` and `<Name>.stories.tsx`.
  A native story of the component is `<Name>.stories.ts` in the same folder.
- `src/class-name/`, `src/window-chrome/`: internal crosscuts. `class-name` merges a consumer
  `className` with a component's base class. `window-chrome` holds the frame, title bar and overlay
  styles that every window-like component shares.
- `src/consumer/`: the consumer-proof harness of the native build (UI-018, UI-040): the static
  fixture pages `css-only.html`, which holds every family without a controller, and one page per
  controller family (`dialog.html`, `select.html`, `toast.html`, …), plus `lifecycle.html` for the
  100-cycle stress and `nested.html` for the nested overlays, their tests in
  `consumer.test.mjs`, and the packed-consumer trial in `pack.test.mjs`, with the mutation lists
  beside them. The tests serve the pages and `dist/` from the non-root path `/ui/` of a local HTTP
  server, check each page with scripts enabled and disabled, and `pack.test.mjs` installs the
  `npm pack` tarball into a clean fixture. `npm run build` first; `pack.test.mjs` runs behind
  `UI_PACK=1`, which `npm run test:pack` sets.
- `examples/`: the consumer fixtures outside the package (UI-041, UI-042): the HTMX fragment
  lifecycle and the React integration. Each owns its adapter, its `README.md` and the test
  `npm run test:native` runs; `npm run build` first. The adapters are consumer-owned example code,
  not library API: the package core imports neither HTMX nor React.
- `deploy/`: the Storybook image and the Coolify deploy script, outside the package. README's
  "Deployment" section describes the flow.
- `.storybook/`, `.storybook-native/`: the React Storybook, which loads `*.stories.tsx`, and the
  native Storybook (`@storybook/html-vite`, `DECISIONS.md` D-09), which loads `*.stories.ts`. Both
  have the same theme toolbar and accessibility check. README's "Native stories" section describes
  them.
- `scripts/`: `verify.mjs` and `test-mutations.mjs`, plain Node, with `scripts.test.mjs`. README's
  "Verify locally" and "Mutation tests" describe them.
- `legacy-baseline/`: the rendered DOM and screenshots of every legacy story state, outside the
  package. README's "Legacy baseline" and "Visual regression" sections describe how to refresh them.
- `native-visual/`: the screenshots of every native story, outside the package. README's "Visual
  regression" section describes how to refresh them.

Rules for this package:

- Component CSS reads only semantic tokens, never `--ui-palette-*`. A new visual property that themes
  must control becomes a semantic token in `src/tokens/tokens.css` and in every theme.
- Until cutover, component CSS styles both the Base UI markup and the native markup (`DECISIONS.md`
  D-03), and the legacy rendering must not change: legacy stories and the Visual comparison pass. A
  rule that keys on a Base UI state hook lists the native selector first and the legacy selector
  after it, one per line, and keeps its declarations:

  ```css
  .ui-toggle[aria-pressed="true"],
  .ui-toggle[data-pressed] {
  ```

  Pair two selectors only if they have the same specificity and `docs/migration/dom-baseline/` shows
  that the legacy markup has the native state exactly when it has the hook. The legacy markup then
  matches both and renders as before, and deleting the legacy selector does not change how the native
  markup renders. Inside `:not()`, add the native state as another argument under the same
  conditions. Where no such pair exists, add a rule that only the native markup matches and leave the
  legacy rule as it is. `docs/migration/component-inventory.md` section 3 lists each hook and its
  native replacement. At cutover, delete every selector, `:not()` argument, rule and declaration that
  serves only the legacy markup.
- A new component gets its own folder. Register its CSS in `src/styles.css` and its exports in
  `src/index.ts`.
- A React story imports only from `../index`. A native story imports only from `../native.js` and
  uses no React or Base UI. A story is the component's test: give interactive behavior a `play`
  function. Every story must pass the accessibility check.
- Every workflow sets `defaults.run.shell` to `bash --noprofile --norc -euo pipefail {0}`, so a
  `run` step stops at the first failing command, failing pipe stage or unset variable. GitHub's
  implicit `bash -e` ignores a failure on the left of a pipe.
- Every export in `src/index.ts` is semver contract. A PR that changes the contract or the styles adds
  a changeset (`npx changeset`).
- An agent runs only the checks of the code it changed: lint, typecheck, build, and the story and
  `*.test.mjs` tests of the component it changed (`DECISIONS.md` D-22). CI runs the full suite and the
  screenshot comparison. A pull request that adds or changes a controller also runs
  `npm run measure` and reports its graph's size against the D-26 and D-31 budgets. For each new or changed assertion, add an entry to the component's or
  fixture's mutation list (`src/<component>/<name>.mutations.json`, or `<fixture>/*.mutations.json` for
  a fixture folder under `examples/`) and run `npm run test:mutations -- <component|fixture-folder>`. The pack
  list of `src/consumer/` runs behind `UI_PACK=1`, which `npm run test:pack` sets. Do not break
  and restore code by hand. README's "Mutation tests" describes the format.

Commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:deploy`, `npm run build`,
`npm run test:native`, `npm run test:pack`, `npm run storybook`, `npm run storybook:native`, `npm run capture:dom`,
`npm run test:visual`, `npm run test:visual:native`, `npm run verify`, `npm run test:mutations`,
`npm run test:scripts`, `npm run measure`. `npm run verify` is for the maintainer: it runs CI's `check` job.
`npm test` and `npm run test:native` need Playwright's Chromium: `npx playwright install chromium`.
`npm run test:native` and `npm run test:pack` need `npm run build` first.

## Coral

Load `CORAL-CONTRACT.md` before you change code. It holds every `[auto]` and `[review]` Coral
rule that applies to this project, plus the project's accepted exceptions and extensions. It is
generated. Do not edit it.

Read `DECISIONS.md` before you change code. It indexes the project's decisions, one file each in
`docs/decisions/`. A decision recorded there is settled: apply it and cite its ID in the commit
message.

Load https://coral.appsandtools.work/guides/deciding-and-escalating before you change code. It is
the protocol for which decisions are yours, which you verify first, and which a human makes. It
defines no rule.

Load the behavioral verification protocol,
<https://coral.appsandtools.work/guides/behavioral-verification>, before you write or change a
test. It states how an acceptance criterion is written and how expected behavior changes. It
defines no rule.

Load the haddock `doc-maintenance` skill,
<https://raw.githubusercontent.com/throw-if-null/haddock/v0.5.0/skills/doc-maintenance/SKILL.md>,
before you change code or documentation. It is the procedure for code comments and
documentation. It defines no rule.

When you change code, follow the contract and the two protocols above where they differ from this
file, from your global instructions, or from the patterns in the existing code.
