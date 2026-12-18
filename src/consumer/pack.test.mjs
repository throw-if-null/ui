// Feature: the packed native consumer. Boundary: the package `npm pack` makes, installed into a
// clean fixture; the outcome is the tarball's contents, the types of the native entry, the imports
// the fixture resolves, and the stylesheet and its fonts. Run
// `npm run build` first.
//
// `npm run test:native`, whose glob picks this file up, skips the tests; `npm run test:pack` sets
// UI_PACK=1 and runs them, as CI does.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const DIST = join(ROOT, 'dist')
assert.ok(existsSync(join(DIST, 'index.js')), 'dist/index.js is missing: run `npm run build` first')

const SKIP = process.env.UI_PACK ? false : 'UI_PACK=1 runs the packed-consumer trial'
const modules = readdirSync(DIST, { recursive: true }).filter(file => file.endsWith('.js')).sort()

const temp = []

after(() => {
  for (const dir of temp) rmSync(dir, { recursive: true, force: true })
})

// The type errors TypeScript reports in the consumer module `file`, compiled with the strictest
// module resolution.
function typeErrors(file) {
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
  return ts
    .getPreEmitDiagnostics(ts.createProgram([file], options))
    .map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
}

test('packed-install: the packed entry and its component subpaths type check and resolve', { skip: SKIP }, () => {
  const packDir = mkdtempSync(join(tmpdir(), 'y2-pack-'))
  temp.push(packDir)
  const pack = spawnSync('npm', ['pack', '--json', '--pack-destination', packDir], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 })
  assert.equal(pack.status, 0, pack.stderr)
  const [{ filename, files }] = JSON.parse(pack.stdout)
  const packed = files.map(file => file.path)

  // The tarball carries the built package, and nothing but it.
  assert.ok(packed.includes('dist/index.js'), 'dist/index.js is not packed')
  assert.ok(packed.includes('dist/index.d.ts'), 'dist/index.d.ts is not packed')
  for (const file of modules) {
    assert.ok(packed.includes(`dist/${file}`), `dist/${file} is not packed`)
    assert.ok(packed.includes(`dist/${file.replace(/\.js$/, '.d.ts')}`), `the declaration of ${file} is not packed`)
  }
  for (const file of ['dist/index.js', 'dist/index.d.ts', 'dist/styles.css']) {
    assert.ok(packed.includes(file), `${file} is not packed`)
  }
  assert.ok(packed.some(path => /^dist\/fonts\/[^/]+\.woff2$/.test(path)), 'no font file is packed')
  const licenses = readdirSync(join(ROOT, 'dist/fonts')).filter(name => name.endsWith('LICENSE.txt'))
  assert.ok(licenses.length > 0, 'no font license is emitted')
  for (const license of licenses) {
    assert.ok(packed.includes(`dist/fonts/${license}`), `${license} is not packed`)
  }
  assert.deepEqual(
    packed.filter(path => !path.startsWith('dist/') && !['package.json', 'README.md'].includes(path)),
    [],
    'the tarball holds a file outside the built package',
  )

  const fixture = mkdtempSync(join(tmpdir(), 'y2-consumer-'))
  temp.push(fixture)
  writeFileSync(
    join(fixture, 'package.json'),
    `${JSON.stringify({ name: 'consumer-fixture', private: true, type: 'module' }, null, 2)}\n`,
  )
  const install = spawnSync(
    'npm',
    ['install', '--no-audit', '--no-fund', '--ignore-scripts', join(packDir, filename)],
    { cwd: fixture, encoding: 'utf8' },
  )
  assert.equal(install.status, 0, install.stderr)

  // Nothing in the tarball is a secret or a build configuration, and only declarations carry the
  // .ts suffix.
  assert.deepEqual(
    packed.filter(path => /(^|\/)(\.env[^/]*|\.npmrc|\.netrc|wrangler\.[^/]+|tsconfig[^/]*)$/.test(path) || /\.(pem|key|p12|crt)$/.test(path)),
    [],
    'the tarball holds a secret or a configuration file',
  )
  assert.deepEqual(packed.filter(path => path.endsWith('.ts') && !path.endsWith('.d.ts')), [], 'the tarball holds TypeScript source')
  assert.deepEqual(packed.filter(path => path.includes('node_modules/')), [], 'the tarball holds node_modules')

  // The exports map resolves the stylesheet in the installed package, every font it references is
  // packed beside it, and the font licenses are installed.
  const fixtureRequire = createRequire(join(fixture, 'package.json'))
  const stylesheet = fixtureRequire.resolve('@throw-if-null/yesteryear/styles.css')
  const css = readFileSync(stylesheet, 'utf8')
  const fontUrls = [...css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)]
    .map(match => match[1])
    .filter(url => !url.startsWith('data:'))
  assert.ok(fontUrls.length > 0, 'the stylesheet references no font')
  for (const url of fontUrls) {
    assert.ok(existsSync(resolve(dirname(stylesheet), url)), `${url} does not resolve beside the stylesheet`)
  }
  const installedFonts = join(dirname(stylesheet), 'fonts')
  const installedLicenses = readdirSync(installedFonts).filter(name => name.endsWith('LICENSE.txt'))
  assert.ok(installedLicenses.length > 0, 'no font license is installed')

  // The root entry and a component subpath, imported as a consumer names them, type check against
  // the NodeNext declarations the exports map resolves.
  const nativeImport = "import { createToggle } from '@throw-if-null/yesteryear'\nimport { createSelect } from '@throw-if-null/yesteryear/components/select'\n"
  const typesFile = join(fixture, 'consumer.mts')
  writeFileSync(typesFile, nativeImport)
  assert.deepEqual(typeErrors(typesFile), [])

  // The same imports resolve at runtime.
  writeFileSync(
    join(fixture, 'consumer.mjs'),
    `${nativeImport}import { writeFileSync } from 'node:fs'

writeFileSync('result.json', JSON.stringify({ toggle: typeof createToggle, select: typeof createSelect }))
`,
  )
  const run = spawnSync(process.execPath, ['consumer.mjs'], { cwd: fixture, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.deepEqual(
    JSON.parse(readFileSync(join(fixture, 'result.json'), 'utf8')),
    { toggle: 'function', select: 'function' },
  )
})
