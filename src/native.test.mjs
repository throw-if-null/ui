// Feature: the native build. Boundary: the modules `npm run build` writes to dist/native/, read as
// files and imported as a consumer imports them, and the package `npm pack` makes. Run
// `npm run build` first.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC = fileURLToPath(new URL('.', import.meta.url))
const NATIVE = fileURLToPath(new URL('../dist/native/', import.meta.url))
const ENTRY = new URL('../dist/native/native.js', import.meta.url).href

assert.ok(existsSync(fileURLToPath(ENTRY)), 'dist/native/native.js is missing: run `npm run build` first')

const modules = readdirSync(NATIVE, { recursive: true }).filter(file => file.endsWith('.js')).sort()
const read = file => readFileSync(join(NATIVE, file), 'utf8')

// Runs `probe` in a new Node process, where no module is cached yet and no test has changed a
// global, and returns the JSON value it resolves to. `probe` cannot use this module's scope. The
// value travels on file descriptor 3, so that output of the imported modules cannot corrupt it.
function inNewNode(probe, ...args) {
  const source = `import { writeSync } from 'node:fs'
    writeSync(3, JSON.stringify(await (${probe})(...${JSON.stringify(args)})))`
  const { status, output, stderr } = spawnSync(process.execPath, ['--input-type=module', '--eval', source], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe', 'pipe'],
  })
  assert.equal(status, 0, stderr)
  return JSON.parse(output[3])
}

test('legacy-build-unchanged: the legacy files are built and the exports are those of 0.7', () => {
  for (const file of ['dist/index.js', 'dist/index.d.ts', 'dist/styles.css']) {
    assert.ok(existsSync(join(ROOT, file)), `${file} is missing`)
  }
  assert.ok(readdirSync(join(ROOT, 'dist/fonts')).some(file => file.endsWith('.woff2')))
  const { exports } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.deepEqual(exports, {
    '.': { types: './dist/index.d.ts', import: './dist/index.js' },
    './styles.css': './dist/styles.css',
    './package.json': './package.json',
  })
})

test('legacy-build-unchanged: no native module is in the legacy output or the tarball', () => {
  const [{ files }] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8' }))
  const packed = files.map(file => file.path)
  assert.ok(packed.includes('dist/index.js'))
  assert.deepEqual(packed.filter(path => path.startsWith('dist/native/')), [])
  for (const file of modules) {
    const stem = file.replace(/\.js$/, '')
    for (const legacy of [`dist/${stem}.js`, `dist/${stem}.d.ts`]) {
      assert.ok(!existsSync(join(ROOT, legacy)), `the legacy build emitted ${legacy}`)
    }
  }
})

test('native-output-framework-free', () => {
  const framework = /^(react|react-dom|@base-ui\/react)(\/|$)/
  for (const file of modules) {
    const { importedFiles } = ts.preProcessFile(read(file), true, true)
    for (const { fileName } of importedFiles) assert.doesNotMatch(fileName, framework, `${file} imports ${fileName}`)
  }
})

test('native-import-without-dom', () => {
  const result = inNewNode(async entry => {
    // Every own property of globalThis, of each object or function it holds, and of each of their
    // prototypes, so that a patched built-in counts as a changed global.
    function snapshot() {
      const objects = new Map([[globalThis, 'globalThis']])
      for (const key of Reflect.ownKeys(globalThis)) {
        const { value } = Object.getOwnPropertyDescriptor(globalThis, key)
        if (value === null || (typeof value !== 'object' && typeof value !== 'function')) continue
        if (!objects.has(value)) objects.set(value, String(key))
        const prototype = Object.getOwnPropertyDescriptor(value, 'prototype')?.value
        if (prototype && !objects.has(prototype)) objects.set(prototype, `${String(key)}.prototype`)
      }
      const properties = new Map()
      for (const [object, name] of objects) {
        for (const key of Reflect.ownKeys(object)) {
          properties.set(`${name}.${String(key)}`, Object.getOwnPropertyDescriptor(object, key))
        }
      }
      return properties
    }
    const same = (a, b) =>
      ['value', 'get', 'set', 'writable', 'enumerable', 'configurable'].every(field => Object.is(a[field], b[field]))

    const hasDom = typeof window !== 'undefined' || typeof document !== 'undefined'
    // The first pass makes Node create the globals it defines lazily (undici's global dispatcher).
    snapshot()
    const before = snapshot()
    await import(entry)
    const after = snapshot()
    const changed = [...new Set([...before.keys(), ...after.keys()])].filter(
      name => !before.has(name) || !after.has(name) || !same(before.get(name), after.get(name)),
    )
    return { hasDom, changed }
  }, ENTRY)

  assert.equal(result.hasDom, false)
  assert.deepEqual(result.changed, [])
})

test('native-declarations', () => {
  for (const file of modules) {
    const declarations = file.replace(/\.js$/, '.d.ts')
    assert.ok(existsSync(join(NATIVE, declarations)), `${file} has no ${declarations}`)
  }
})

test('native-modules-mirror-source: each emitted module is one source module', () => {
  assert.ok(modules.includes('native.js'))
  for (const file of modules) {
    const source = file.replace(/\.js$/, '.ts')
    assert.ok(existsSync(join(SRC, source)), `${file} has no src/${source}`)
  }
})

test('no-logging: no emitted module refers to the console', () => {
  for (const file of modules) {
    const sourceFile = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
    const found = []
    const visit = node => {
      if ((ts.isIdentifier(node) || ts.isStringLiteralLike(node)) && node.text === 'console') {
        found.push(`${file}:${sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1}`)
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
    assert.deepEqual(found, [])
  }
})

test('no-logging: importing the entry writes nothing and installs no handler', () => {
  const result = inNewNode(async entry => {
    const calls = []
    const watch = (object, method, name) => {
      const original = object[method]
      object[method] = function (...args) {
        calls.push(name)
        return original.apply(this, args)
      }
    }
    for (const method of Object.keys(console)) {
      if (typeof console[method] === 'function') watch(console, method, `console.${method}`)
    }
    watch(process.stdout, 'write', 'process.stdout.write')
    watch(process.stderr, 'write', 'process.stderr.write')
    for (const method of ['on', 'addListener', 'once', 'prependListener', 'prependOnceListener']) {
      watch(process, method, `process.${method}`)
    }
    watch(process, 'setUncaughtExceptionCaptureCallback', 'process.setUncaughtExceptionCaptureCallback')
    // Stand-ins for the browser's global event targets, so that a module that installs a handler
    // only where it finds a DOM is caught too.
    const targets = { window: new EventTarget(), document: new EventTarget() }
    Object.assign(globalThis, targets, { self: targets.window })
    for (const [name, target] of Object.entries(targets)) watch(target, 'addEventListener', `${name}.addEventListener`)
    globalThis.addEventListener = (...args) => targets.window.addEventListener(...args)

    await import(entry)

    const handlerProperties = Object.entries(targets).flatMap(([name, target]) =>
      Object.keys(target).filter(key => key.startsWith('on')).map(key => `${name}.${key}`),
    )
    return [...calls, ...handlerProperties]
  }, ENTRY)

  assert.deepEqual(result, [])
})
