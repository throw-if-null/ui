// Feature: the retro theme's palette data. Boundary: the entry in dist/, imported as a consumer
// imports it. Run `npm run build` first.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url))

assert.ok(existsSync(join(DIST, 'index.js')), 'dist/index.js is missing: run `npm run build` first')

const native = await import(new URL('../../dist/index.js', import.meta.url).href)

// The type errors TypeScript reports in `source`, compiled as a consumer's module beside the native
// entry. Errors inside the packages' declaration files are left out: an import that does not resolve
// gives `any`, which the type checks in `source` reject.
function typeErrors(source, moduleOptions) {
  const file = join(DIST, 'consumer.ts')
  const options = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2023,
    lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
    types: [],
    ...moduleOptions,
  }
  const host = ts.createCompilerHost(options)
  const { getSourceFile, fileExists, readFile } = host
  host.getSourceFile = (name, languageVersion, ...rest) =>
    name === file ? ts.createSourceFile(name, source, languageVersion) : getSourceFile.call(host, name, languageVersion, ...rest)
  host.fileExists = name => name === file || fileExists.call(host, name)
  host.readFile = name => (name === file ? source : readFile.call(host, name))
  return ts
    .getPreEmitDiagnostics(ts.createProgram([file], options, host))
    .filter(diagnostic => diagnostic.file?.fileName === file)
    .map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
}

test('palette-data: the entry exports the five retro palettes', () => {
  assert.deepEqual(native.retroPalettes, ['teal', 'blue', 'lavender', 'orange', 'brown'])
})

test('palette-data-equal: the native declarations export RetroPalette and ColorMode', () => {
  const errors = typeErrors(`
    import { retroPalettes, type ColorMode, type RetroPalette } from './index.js'

    const palettes: readonly RetroPalette[] = retroPalettes
    const modes: ColorMode[] = ['light', 'dark']
    void [palettes, modes]

    // @ts-expect-error Not a palette.
    const palette: RetroPalette = 'red'
    // @ts-expect-error Not a mode.
    const mode: ColorMode = 'dim'
    void [palette, mode]
  `, { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext })
  assert.deepEqual(errors, [])
})
