import { describe, expect, inject, test } from 'vitest'
import { page } from 'vitest/browser'
import { retroPalettes, type ColorMode } from '../src/index'
import { catalog, type ThemeGlobals } from './catalog'
import { interactiveStates, resetPointer, settle } from './states'

declare module 'vitest' {
  export interface ProvidedContext {
    legacyVisualEnabled: boolean
  }
}

const modes: ColorMode[] = ['light', 'dark']

// The default theme and the ten retro combinations. The default theme ignores palette and mode.
const themes: Array<{ name: string; globals: ThemeGlobals }> = [
  { name: 'default', globals: { theme: 'default', palette: 'teal', mode: 'light' } },
  ...retroPalettes.flatMap(palette => modes.map(mode => ({
    name: `retro-${palette}-${mode}`,
    globals: { theme: 'retro' as const, palette, mode },
  }))),
]

// The whole <body>, so popups and overlays in portals are in the screenshot.
async function matchesBaseline(name: string): Promise<unknown> {
  try {
    await expect.element(page.elementLocator(document.body)).toMatchScreenshot(name)
    return undefined
  } catch (error) {
    return error
  }
}

describe.skipIf(!inject('legacyVisualEnabled'))('legacy stories look as in their baselines', () => {
  for (const entry of catalog.filter(e => e.kind === 'story')) {
    describe(entry.id, () => {
      for (const theme of themes) {
        // Every state is compared even when an earlier one differs, so one run reports all of them.
        test(theme.name, async () => {
          await resetPointer()
          await entry.render(theme.globals)
          await settle()
          const failures = [await matchesBaseline(`${entry.id}/0-rendered-${theme.name}`)]
          for (const [index, state] of (interactiveStates[entry.id] ?? []).entries()) {
            await state.act()
            await settle()
            failures.push(await matchesBaseline(`${entry.id}/${index + 1}-${state.name}-${theme.name}`))
          }
          const errors = failures.filter(Boolean)
          if (errors.length > 0) throw new AggregateError(errors, `${errors.length} screenshot(s) differ from the baseline`)
        })
      }
    })
  }
})
