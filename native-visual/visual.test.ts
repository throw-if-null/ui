import type { Meta, StoryObj } from '@storybook/html-vite'
import { composeStory } from 'storybook/preview-api'
import { describe, expect, inject, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { retroPalettes, type ColorMode, type RetroPalette } from '../src/native.js'

declare module 'vitest' {
  export interface ProvidedContext {
    nativeVisualEnabled: boolean
  }
}

interface ThemeGlobals {
  theme: 'default' | 'retro'
  palette: RetroPalette
  mode: ColorMode
}

type CsfModule = { default: Meta } & Record<string, StoryObj>

// The stories that .storybook-native/main.ts loads.
const storyModules = import.meta.glob<CsfModule>(['../src/**/*.stories.ts', '../.storybook-native/*.stories.ts'], {
  eager: true,
})

const modes: ColorMode[] = ['light', 'dark']

// The default theme and the ten retro combinations. The default theme ignores palette and mode.
const themes: Array<{ name: string; globals: ThemeGlobals }> = [
  { name: 'default', globals: { theme: 'default', palette: 'teal', mode: 'light' } },
  ...retroPalettes.flatMap(palette => modes.map(mode => ({
    name: `retro-${palette}-${mode}`,
    globals: { theme: 'retro' as const, palette, mode },
  }))),
]

// Every story, rendered without its play function: the play function is the story's test.
const stories = Object.keys(storyModules).sort().flatMap(path => {
  const { default: meta, ...exports } = storyModules[path]
  return Object.entries(exports)
    .filter(([exportName]) => exportName !== '__namedExportsOrder')
    .map(([exportName, story]) => {
      const compose = (globals?: ThemeGlobals) =>
        composeStory({ ...story, play: undefined }, { ...meta, play: undefined }, { initialGlobals: globals }, undefined, exportName)
      return { id: compose().id, render: (globals: ThemeGlobals) => compose(globals).run() }
    })
})

describe.skipIf(!inject('nativeVisualEnabled'))('native stories look as in their baselines', () => {
  for (const story of stories) {
    describe(story.id, () => {
      for (const theme of themes) {
        test(theme.name, async () => {
          // Stories render at the top-left corner, where the pointer starts, so it could hover a
          // story: a hovered label also hovers its control. Move it just outside the page, as the
          // legacy screenshots do.
          await userEvent.hover(page.elementLocator(document.documentElement), { position: { x: -1, y: -1 }, force: true })
          await story.render(theme.globals)
          await document.fonts.ready
          // The whole <body>, so elements outside the story's root are in the screenshot.
          await expect.element(page.elementLocator(document.body)).toMatchScreenshot(`${story.id}/${theme.name}`)
        })
      }
    })
  }
})
