---
"@throw-if-null/ui": minor
---

Add color palettes and a dark mode to the retro theme.

- `data-palette` selects `teal` (the default), `blue`, `lavender`, `orange` or `brown`.
- `data-mode` selects `light` (the default) or `dark`.
- Put both attributes on the same element as `data-theme`.
- `retroPalettes` exports the palette values. `RetroPalette` and `ColorMode` are their types.
- In every palette and mode, text meets WCAG AA contrast (4.5:1), and outlines and focus rings meet 3:1.

`InputGroup`'s icon cell uses the surface color and muted text instead of the accent color.
