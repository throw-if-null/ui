# Positioning PoC

The PoC of issue UI-029: it compares two candidates for positioning the DropdownMenu popup, the
custom Select popup and the tooltip, on the fixture `poc.html` — the markup shapes of
[`../dom-baseline/`](../dom-baseline/) with the built retro theme from `dist/styles.css`:

- `local-positioning.mjs` — a local module written for this PoC: flip, shift, available-height
  clamping, the `--available-height`/`--anchor-width`/`--transform-origin` custom properties the
  component CSS reads, and repositioning on scroll and window resize.
- `floating-positioning.mjs` — the same `positionPopup` contract wired to `@floating-ui/dom`
  (pinned devDependency), with `computePosition`, `autoUpdate` and the `offset`, `flip`, `shift`
  and `limitShift` middleware. Flip, shift and the coordinates come from the library; the three
  custom properties are measured in the glue.

The candidates are compared on flip, shift, available height, top layer, scroll and resize
repositioning, cleanup, CSP and minified+gzip size. The results and the evaluation records of both
candidates are [`local-positioning.md`](local-positioning.md) and
[`floating-ui-dom.md`](floating-ui-dom.md); the draft decisions cite them. This harness gathers
evidence, it is not a repository test.

Run it (Chromium is Playwright's; `flock` serializes browser runs on a shared machine):

```sh
npm run build
flock -w 1800 /tmp/opencode/ui-batch.lock -- node docs/migration/poc/positioning/run-poc.mjs
node docs/migration/poc/positioning/measure-size.mjs
```

`run-poc.mjs` serves this folder, `dist/` and `node_modules/` on a local HTTP server under a strict
content-security-policy header — the page carries exactly one inline script, the import map that
resolves `@floating-ui/dom` for the browser, pinned by its SHA-256 hash — and prints one row per
axis and candidate. `measure-size.mjs` bundles each candidate with `vite build` (the package's
minifier) into a temporary directory and reports raw and `gzip -9` sizes.

Files: `poc.html` (fixture), `poc.css` (fixture layout, no inline styles), `poc-main.mjs` (open,
close and position each popup through the candidate), `run-poc.mjs` (driver), `measure-size.mjs`
(size), the two candidate modules.
