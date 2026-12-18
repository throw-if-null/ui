---
"@throw-if-null/yesteryear": major
---

The package renames to `@throw-if-null/yesteryear` and the shipped namespace becomes `y2-` (D-40): classes are `y2-*`, custom properties `--y2-*`, the cascade layer is `y2`, custom events are `y2:*` with their TypeScript declarations, private-only selectors carry `y2-__*`, and the error export is the full word `YesteryearError` with the categories and codes unchanged. The documented configuration attributes take the prefix in the same break: `data-variant`, `data-size`, `data-tone`, `data-side`, `data-type` and `data-value` become `data-y2-variant`, `data-y2-size`, `data-y2-tone`, `data-y2-side`, `data-y2-type` and `data-y2-value`.

**Migration:** the guide's "The y2- namespace" table maps every name mechanically — classes, tokens, layer, events, error names, attributes and import specifiers. `data-palette` and `data-mode` are unchanged, the `./components/*` subpaths keep their shape, and `styles.css` keeps its filename. The old `@throw-if-null/ui` name keeps serving the legacy 0.7 React line and will carry a deprecation pointer to this package.
