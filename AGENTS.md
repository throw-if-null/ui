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
- `src/ui-error/`: the crosscut `UiError`, the error model of the native API (`DECISIONS.md` D-07).
- `src/styles.css`: the package stylesheet. It imports every CSS file into the cascade layer `ui`.
- `src/tokens/`: palette and semantic tokens with default-theme values.
- `src/themes/`: one file per theme, overriding semantic tokens under `[data-theme="<name>"]`.
- `src/<component>/`: one folder per component: `<Name>.tsx`, `<name>.css` and `<Name>.stories.tsx`.
- `src/class-name/`, `src/window-chrome/`: internal crosscuts. `class-name` merges a consumer
  `className` with a component's base class. `window-chrome` holds the frame, title bar and overlay
  styles that every window-like component shares.
- `deploy/`: the Storybook image and the Coolify deploy script, outside the package. README's
  "Deployment" section describes the flow.
- `legacy-baseline/`: the rendered DOM and screenshots of every legacy story state, outside the
  package. README's "Legacy baseline" section describes how to refresh them.

Rules for this package:

- Component CSS reads only semantic tokens, never `--ui-palette-*`. A new visual property that themes
  must control becomes a semantic token in `src/tokens/tokens.css` and in every theme.
- A new component gets its own folder. Register its CSS in `src/styles.css` and its exports in
  `src/index.ts`.
- Stories import only from `../index`. A story is the component's test: give interactive behavior a
  `play` function. Every story must pass the accessibility check.
- Every workflow sets `defaults.run.shell` to `bash --noprofile --norc -euo pipefail {0}`, so a
  `run` step stops at the first failing command, failing pipe stage or unset variable. GitHub's
  implicit `bash -e` ignores a failure on the left of a pipe.
- Every export in `src/index.ts` is semver contract. A PR that changes the contract or the styles adds
  a changeset (`npx changeset`).

Commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:deploy`, `npm run build`,
`npm run test:native`, `npm run storybook`, `npm run capture:dom`, `npm run test:visual`.
`npm test` needs Playwright's Chromium: `npx playwright install chromium`. `npm run test:native` needs
`npm run build` first.

## Coral

Load `CORAL-CONTRACT.md` before you change code. It holds every `[auto]` and `[review]` Coral
rule that applies to this project, plus the project's accepted exceptions and extensions. It is
generated. Do not edit it.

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
