---
"@throw-if-null/yesteryear": major
---

Retro is the package's only theme (D-39): its teal light-mode values are now the root semantic tokens, and the `data-theme` attribute leaves the public contract — no theme attribute exists and no `[data-theme="default"]` restore exists, so the stylesheet reads no theme attribute at all. The `data-palette` (`teal`, `blue`, `lavender`, `orange`, `brown`) and `data-mode` (`light`, `dark`) axes keep their names, values and defaults, and `retroPalettes`, `RetroPalette` and `ColorMode` are unchanged. Pages that rendered `data-theme="retro"` render identically with the attribute dropped.

**Migration:** remove `data-theme` from your markup — a page that set `data-theme="retro"` (with any palette and mode) renders pixel-identical without it, and a page that relied on the default theme now renders retro. `[data-theme="default"]` no longer restores a second theme inside a subtree; scope color with `data-palette` and `data-mode` on the subtree element instead.
