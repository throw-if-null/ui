# D-40 The package is yesteryear, with the y2- namespace

- **Date**: 2026-12-18
- **Decision**: The package renames to `@throw-if-null/yesteryear` and the shipped namespace becomes `y2-`: classes `y2-*`, custom properties `--y2-*`, the cascade layer `y2`, custom events `y2:*` with their TypeScript declarations, private-only selectors `y2-__*` per the UI-082 rule, and the error export takes the full word with categories and codes unchanged. Supersedes the migration plan's "Do not introduce … an alternate namespace" clause and revises D-03's release boundary: the old `@throw-if-null/ui` name serves the legacy 0.7 line and a deprecation pointer.
- **Reason**: The project's identity is the retro design language (D-39); "yesteryear" names it, and `y2` evokes the era the design language draws from. The `ui-` prefix was inherited from the 0.7 line, is generic, and is collision-prone in the global class and custom-property namespaces; a package rename is the one moment a namespace change rides a single migration guide rather than becoming a second break. Bootstrap (`bootstrap`/`bs-`) and Material (`material-components-web`/`mdc-`) pair a full package name with a compact prefix; `y2-` follows that shape with meaning.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A future identity change forces another breaking namespace decision, or the legacy role of the old npm name ends.
- **Issue**: UI-087
