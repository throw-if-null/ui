// The native entry's copy of the values in palettes.ts, which the legacy entry exports. A module
// that both entries import would put a native module into the legacy output, which the test
// legacy-build-unchanged in src/native.test.mjs rejects. src/themes/retro.test.mjs checks that the
// two entries export the same values and types.

/** The `data-palette` values of the retro theme. The first one is the default. */
export const retroPalettes = ['teal', 'blue', 'lavender', 'orange', 'brown'] as const

export type RetroPalette = (typeof retroPalettes)[number]

/** The `data-mode` values. Without `data-mode`, a theme is light. */
export type ColorMode = 'light' | 'dark'
