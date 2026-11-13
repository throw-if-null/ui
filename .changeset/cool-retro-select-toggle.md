---
"@throw-if-null/ui": minor
---

Make the retro theme easier on the eyes, and add Select, Toggle and ToggleGroup.

- Retro palette: grey-green surfaces, teal title bars, dark slate text and outlines instead of near-black, orange kept as the accent, lighter shadows.
- Retro body text uses IBM Plex Sans (bundled, OFL). Titles, labels and buttons keep Space Mono.
- New semantic tokens `--ui-color-titlebar-hover` and `--ui-color-titlebar-focus`. Inside a title bar, `--ui-color-surface-hover` and `--ui-color-focus` take these values.
- New components: `Select` (`SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectSeparator`), `Toggle`, `ToggleGroup`.
