import { composeStory, type Meta, type StoryObj } from '@storybook/react-vite'
import type { ColorMode, RetroPalette } from '../src/index'
import { fixtures } from './fixtures'

export interface ThemeGlobals {
  theme: 'default' | 'retro'
  palette: RetroPalette
  mode: ColorMode
}

export interface CatalogEntry {
  /** Storybook story id, for example `components-select--selects-and-shows-label`. */
  id: string
  /** The id of the story's title, for example `components-select`. One baseline file per family. */
  family: string
  title: string
  exportName: string
  /** A fixture renders a usage that no story covers. It is not a story. */
  kind: 'story' | 'fixture'
  /** Renders the story with the theme globals and without its play function. */
  render(globals: ThemeGlobals): Promise<void>
}

type CsfModule = { default: Meta } & Record<string, StoryObj>

const storyModules = import.meta.glob<CsfModule>('../src/**/*.stories.tsx', { eager: true })

function entry(kind: CatalogEntry['kind'], meta: Meta, exportName: string, story: StoryObj): CatalogEntry {
  // The play function is a story's test; a capture renders the story and drives its states itself.
  const compose = (globals?: ThemeGlobals) =>
    composeStory({ ...story, play: undefined }, { ...meta, play: undefined }, { initialGlobals: globals }, exportName)
  const { id } = compose()
  return {
    id,
    family: id.split('--')[0],
    title: meta.title ?? '',
    exportName,
    kind,
    render: globals => compose(globals).run(),
  }
}

/** Every legacy story, by file path and then by export name, followed by the fixtures. */
export const catalog: CatalogEntry[] = [
  ...Object.keys(storyModules).sort().flatMap(path => {
    const { default: meta, ...stories } = storyModules[path]
    return Object.entries(stories)
      .filter(([exportName]) => exportName !== '__namedExportsOrder')
      .map(([exportName, story]) => entry('story', meta, exportName, story))
  }),
  ...fixtures.map(f => entry('fixture', { title: f.title }, f.exportName, f.story)),
]
