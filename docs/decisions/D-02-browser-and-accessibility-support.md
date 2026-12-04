# D-02 Browser and accessibility support

- **Date**: 2026-11-29
- **Decision**: The browser floor is the browserslist query `baseline 2024`: Chrome and Edge 130, Firefox 132,
  Safari and iOS Safari 18.2 (browserslist 4.29.6, baseline-browser-mapping 2.11.40). Required behavior may rely on
  `<dialog>` with `showModal()`, the Popover API, `:has()`, `:modal`, `inert`, `@starting-style` and
  `transition-behavior`. Invoker commands (`commandfor`), CSS anchor positioning, `dialog[closedby]`, `overlay` exit
  transitions, `field-sizing`, customizable `<select>` and `interestfor` are progressive enhancement only, each with a
  working fallback. CI tests in Chromium; Firefox and WebKit are added for a component whose behavior depends on the
  engine. The accessibility target is WCAG 2.2 AA for documented usages, with WAI-ARIA APG patterns for composite
  widgets. Manual screen-reader checks use Orca with Firefox and Chromium on Fedora; every other platform is
  recorded as a gap unless the maintainer adds it.
- **Reason**: Baseline 2024 covers every native feature the planned components need. "Widely available" would
  exclude `@starting-style` entry transitions; "latest two versions" would exclude devices that lag on Safari
  updates.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A required behavior needs a feature outside Baseline 2024, or a consumer reports users below the
  floor.
- **Issue**: #24
