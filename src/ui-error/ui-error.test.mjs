// Feature: the native error model. Boundary: UiError and its types, imported from the native entry
// in dist/native/ as a consumer imports them. Run `npm run build` first.
//
// Criterion error-shape is about the errors native APIs raise. Each controller's tests assert it for
// the errors that controller raises; these tests assert the class those errors are made of.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const NATIVE = fileURLToPath(new URL('../../dist/native/', import.meta.url))

assert.ok(existsSync(join(NATIVE, 'native.js')), 'dist/native/native.js is missing: run `npm run build` first')

const { UiError } = await import(new URL('../../dist/native/native.js', import.meta.url).href)

// The type errors TypeScript reports for `source`, compiled as a consumer's module beside the native
// entry, with the strictest module resolution.
function typeErrors(source) {
  const file = join(NATIVE, 'consumer.ts')
  const options = {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
    types: [],
    skipDefaultLibCheck: true,
  }
  const host = ts.createCompilerHost(options)
  const { getSourceFile, fileExists, readFile } = host
  host.getSourceFile = (name, languageVersion, ...rest) =>
    name === file ? ts.createSourceFile(name, source, languageVersion) : getSourceFile.call(host, name, languageVersion, ...rest)
  host.fileExists = name => name === file || fileExists.call(host, name)
  host.readFile = name => (name === file ? source : readFile.call(host, name))
  return ts
    .getPreEmitDiagnostics(ts.createProgram([file], options, host))
    .map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
}

test('error-shape: a UiError is an Error with a category, a code and a message', () => {
  const error = new UiError('invalid-state', 'toggle/destroyed', 'The toggle is destroyed.')

  assert.ok(error instanceof UiError)
  assert.ok(error instanceof Error)
  assert.equal(error.name, 'UiError')
  assert.equal(error.category, 'invalid-state')
  assert.equal(error.code, 'toggle/destroyed')
  assert.equal(error.message, 'The toggle is destroyed.')
})

test('error-shape: the native modules share one UiError class', async () => {
  const crosscut = await import(new URL('../../dist/native/ui-error/ui-error.js', import.meta.url).href)
  assert.equal(crosscut.UiError, UiError)

  // `class UiError` or `var UiError = class`, also under a name the bundler renamed, such as UiError$1.
  const definesUiError = node => {
    const isClass = ts.isClassDeclaration(node)
      || (ts.isVariableDeclaration(node) && node.initializer !== undefined && ts.isClassExpression(node.initializer))
    return isClass && node.name !== undefined && ts.isIdentifier(node.name) && node.name.text.startsWith('UiError')
  }
  const definitions = []
  for (const file of readdirSync(NATIVE, { recursive: true }).filter(name => name.endsWith('.js'))) {
    const visit = node => {
      if (definesUiError(node)) definitions.push(file)
      ts.forEachChild(node, visit)
    }
    visit(ts.createSourceFile(file, readFileSync(join(NATIVE, file), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS))
  }
  assert.deepEqual(definitions, ['ui-error/ui-error.js'])
})

test('error-shape: the declarations give a consumer the categories and component-prefixed codes', () => {
  const errors = typeErrors(`
    import { UiError, type UiErrorCategory, type UiErrorCode } from './native.js'

    declare const caught: unknown
    if (caught instanceof UiError) {
      const category: 'invalid-markup' | 'invalid-argument' | 'invalid-state' = caught.category
      const code: \`\${string}/\${string}\` = caught.code
      const message: string = caught.message
      const error: Error = caught
      void [category, code, message, error]
    }

    const categories: UiErrorCategory[] = ['invalid-markup', 'invalid-argument', 'invalid-state']
    const toggleCode: UiErrorCode<'toggle'> = 'toggle/not-a-button'
    void [categories, new UiError('invalid-markup', toggleCode, 'createToggle needs a <button>.')]

    // @ts-expect-error A category outside the model.
    new UiError('invalid-input', 'toggle/not-a-button', 'message')
    // @ts-expect-error A code without the component name.
    new UiError('invalid-markup', 'not-a-button', 'message')
    // @ts-expect-error Another component's code.
    const dialogCode: UiErrorCode<'toggle'> = 'dialog/not-a-dialog'
    void dialogCode
  `)
  assert.deepEqual(errors, [])
})
