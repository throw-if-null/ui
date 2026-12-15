# Contributing

Read [`AGENTS.md`](AGENTS.md), [`DECISIONS.md`](DECISIONS.md),
[`docs/native-contract.md`](docs/native-contract.md) and
[`docs/controller-lifecycle.md`](docs/controller-lifecycle.md) before you change the package. The
Coral contract and the decision log are the rules; the component page template in
`docs/native-contract.md` is the documentation contract.

## A native component change

- [ ] The CSS reads only semantic tokens (`--ui-color-*`, not `--ui-palette-*`), and any new visual
  property that themes must control is a semantic token in `src/tokens/tokens.css` and every theme.
- [ ] The CSS keys on native and ARIA state (`[aria-pressed="true"]`, `:disabled`, `[open]`,
  `:popover-open`), never on a state hook of a removed framework.
- [ ] The markup is documented in `.storybook-native/<Component>.mdx`: canonical HTML, classes and
  attributes with their owner and default, accessible name and keyboard, no-JS behavior, browser
  caveats and the 0.7 migration.
- [ ] A story in `<Component>.stories.ts` gives every interactive criterion a `play` function, and
  passes the accessibility check.
- [ ] A controller follows `docs/controller-lifecycle.md`: validates its markup before enhancing,
  raises `UiError` with a declared category and code, is idempotent on `destroy()`, and leaves no
  listener, timer or attribute behind.
- [ ] Every new or changed assertion has an entry in the component's `*.mutations.json`, and
  `npm run test:mutations -- <component>` reports every entry killed.
- [ ] The tests cover the change: `node --test src/<component>/*.test.mjs`, and the consumer page
  under `src/consumer/` when the family has one.
- [ ] `npm run measure -- --check` passes for a controller change, and the pull request reports the
  graph's size against the D-34 budgets.
- [ ] A changeset (`npx changeset`) records every public-contract or style change.
- [ ] When an export is added, removed or renamed, `docs/migration/guide.md` and
  `docs/migration/component-inventory.md` are updated.

## Checks

Run the checks of the code you changed, as D-22 splits them:

```bash
npm run lint
npm run typecheck
npm run build
npm run test:native
npm run test:pack
npm test
npm run test:scripts
```

`npm run verify` runs the whole CI check job in your checkout. CI runs the full suite and the Visual workflow.

## Pull requests

State the behavior change and its evidence (the tests and the measured numbers), cite the decision IDs the change applies, and keep historical records (`CHANGELOG.md`, `docs/decisions/`,
`docs/migration/dom-baseline/`) out of the diff.
