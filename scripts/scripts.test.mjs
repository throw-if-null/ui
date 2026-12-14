// Feature: the local verification scripts. Boundary: the functions that scripts/verify.mjs,
// scripts/measure.mjs and scripts/test-mutations.mjs export. `npm run test:scripts` runs it, and
// `npm run verify` checks the first test before it runs a step.
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { applyEdit, listFolder } from './test-mutations.mjs'
import { assertStepsMatchCi, ciCheckCommands, STEPS } from './verify.mjs'
import { BUDGETS, formatKib, gzipSize, measure, moduleGraph, overBudget } from './measure.mjs'

test('verify-matches-ci: the steps of verify are the run commands of the check job, in order', () => {
  assertStepsMatchCi()
})

test('verify-matches-ci: a step added to or removed from ci.yml is reported', () => {
  const yaml = `jobs:
  check:
    steps:
      - run: npm ci
${STEPS.map(step => `      - run: ${step.ci}`).join('\n')}
      - run: npm run extra
  deploy:
    steps:
      - run: npm run not-in-check
`
  assert.deepEqual(ciCheckCommands(yaml).slice(-1), ['npm run extra'])
  assert.throws(() => assertStepsMatchCi(yaml), /differ/)
  assert.throws(() => assertStepsMatchCi(yaml.replace('npm run extra', 'npm run lint')), /differ/)
})

test('verify-matches-ci: a multi-line run in the check job is refused', () => {
  assert.throws(() => ciCheckCommands('  check:\n    steps:\n      - run: |\n          npm run lint\n'), /multi-line/)
})

test('mutation-find: the find text must occur exactly once', () => {
  assert.equal(applyEdit('a b c', 'b', 'x'), 'a x c')
  assert.throws(() => applyEdit('a b c', 'z', 'x'), /not found/)
  assert.throws(() => applyEdit('a b b', 'b', 'x'), /more than once/)
  assert.throws(() => applyEdit('a b', '', 'x'), /non-empty/)
})

test('mutation-list-folder: a component folder resolves under src/, a path argument as given', () => {
  const root = fileURLToPath(new URL('..', import.meta.url))
  assert.equal(listFolder('toggle'), join(root, 'src', 'toggle'))
  assert.equal(listFolder('examples/htmx'), join(root, 'examples', 'htmx'))
})

test('measure-gzip: the gzip -9 size is deterministic and smaller than repetitive input', () => {
  const data = Buffer.from('x'.repeat(10_000))
  assert.equal(gzipSize(data), gzipSize(Buffer.from('x'.repeat(10_000))))
  assert.ok(gzipSize(data) < data.length)
})

test('measure-format: bytes format as the one-decimal KB the payload tables use', () => {
  assert.equal(formatKib(1024), '1.0 KB')
  assert.equal(formatKib(1536), '1.5 KB')
})

test('measure-graph: a module graph is the entry and the modules its relative imports reach', () => {
  const dist = mkdtempSync(join(tmpdir(), 'ui-measure-'))
  try {
    mkdirSync(join(dist, 'native', 'toggle'), { recursive: true })
    mkdirSync(join(dist, 'native', 'ui-error'), { recursive: true })
    mkdirSync(join(dist, 'native', 'themes'), { recursive: true })
    writeFileSync(join(dist, 'native', 'ui-error', 'ui-error.js'), 'export class UiError {}\n')
    writeFileSync(join(dist, 'native', 'toggle', 'toggle.js'), 'import { UiError } from "../ui-error/ui-error.js"\nexport const mark = Symbol.for("@throw-if-null/ui:toggle")\n')
    writeFileSync(join(dist, 'native', 'themes', 'retro.js'), 'export const retroPalettes = {}\n')
    const graph = moduleGraph(join(dist, 'native', 'toggle', 'toggle.js'))
    assert.equal(graph.length, 2)
    assert.match(graph[0], /toggle[\\/]toggle\.js$/)
    assert.match(graph[1], /ui-error[\\/]ui-error\.js$/)
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
})

test('measure-report: the report carries the stylesheet, the controller graphs and the fonts', () => {
  const dist = mkdtempSync(join(tmpdir(), 'ui-measure-'))
  try {
    mkdirSync(join(dist, 'native', 'toggle'), { recursive: true })
    mkdirSync(join(dist, 'native', 'dialog'), { recursive: true })
    mkdirSync(join(dist, 'native', 'alert-dialog'), { recursive: true })
    mkdirSync(join(dist, 'native', 'toggle-group'), { recursive: true })
    mkdirSync(join(dist, 'native', 'toast'), { recursive: true })
    mkdirSync(join(dist, 'native', 'dropdown-menu'), { recursive: true })
    mkdirSync(join(dist, 'native', 'select'), { recursive: true })
    mkdirSync(join(dist, 'native', 'sheet'), { recursive: true })
    mkdirSync(join(dist, 'native', 'tooltip'), { recursive: true })
    mkdirSync(join(dist, 'native', 'toolbar'), { recursive: true })
    mkdirSync(join(dist, 'native', 'docked-panel'), { recursive: true })
    mkdirSync(join(dist, 'native', 'positioning'), { recursive: true })
    mkdirSync(join(dist, 'native', 'controller-lifecycle'), { recursive: true })
    mkdirSync(join(dist, 'native', 'ui-error'), { recursive: true })
    mkdirSync(join(dist, 'fonts'), { recursive: true })
    writeFileSync(join(dist, 'styles.css'), '@layer ui {}\n')
    writeFileSync(join(dist, 'native', 'ui-error', 'ui-error.js'), 'export class UiError {}\n')
    writeFileSync(join(dist, 'native', 'controller-lifecycle', 'controller-lifecycle.js'), 'import { UiError } from "../ui-error/ui-error.js"\n')
    writeFileSync(join(dist, 'native', 'toggle', 'toggle.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'dialog', 'dialog.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'alert-dialog', 'alert-dialog.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'toggle-group', 'toggle-group.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'toast', 'toast.js'), 'import { UiError } from "../ui-error/ui-error.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'dropdown-menu', 'dropdown-menu.js'), 'import { UiError } from "../ui-error/ui-error.js"\nimport { positionPopup } from "../positioning/positioning.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'select', 'select.js'), 'import { UiError } from "../ui-error/ui-error.js"\nimport { positionPopup } from "../positioning/positioning.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'sheet', 'sheet.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'tooltip', 'tooltip.js'), 'import { UiError } from "../ui-error/ui-error.js"\nimport { positionPopup } from "../positioning/positioning.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'toolbar', 'toolbar.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'docked-panel', 'docked-panel.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'native', 'positioning', 'positioning.js'), 'export const place = () => {}\n')
    writeFileSync(join(dist, 'fonts', 'space-mono-latin-400-normal.woff2'), 'w')
    writeFileSync(join(dist, 'fonts', 'space-mono-latin-ext-400-normal.woff2'), 'w')
    assert.deepEqual(measure(dist).rows.map(row => row.scenario), [
      'dist/styles.css (tokens, both themes, all components)',
      'Toggle graph (toggle.js, controller-lifecycle.js, ui-error.js)',
      'Dialog graph (dialog.js, controller-lifecycle.js, ui-error.js)',
      'Alert dialog graph (alert-dialog.js, controller-lifecycle.js, ui-error.js)',
      'ToggleGroup graph (toggle-group.js, controller-lifecycle.js, ui-error.js)',
      'Toast graph (toast.js, controller-lifecycle.js, ui-error.js)',
      'DropdownMenu graph (dropdown-menu.js, positioning.js, controller-lifecycle.js, ui-error.js)',
      'Select graph (select.js, positioning.js, controller-lifecycle.js, ui-error.js)',
      'Sheet graph (sheet.js, controller-lifecycle.js, ui-error.js)',
      'Tooltip graph (tooltip.js, positioning.js, controller-lifecycle.js, ui-error.js)',
      'Toolbar graph (toolbar.js, controller-lifecycle.js, ui-error.js)',
      'DockedPanel graph (docked-panel.js, controller-lifecycle.js, ui-error.js)',
      'All eleven controllers, shared modules once',
    ])
    const { fonts } = measure(dist)
    assert.equal(fonts.all.files.length, 2)
    assert.equal(fonts.latin.files.length, 1)
    // The combined row counts every shared module once: eleven graphs whose union is fourteen
    // modules (eleven controller entries, the lifecycle, ui-error, and the three popups' shared
    // positioning).
    assert.equal(measure(dist).rows[12].files.length, 14)
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
})

test('guide-exports: the migration guide names every export of src/index.ts', () => {
  const root = fileURLToPath(new URL('..', import.meta.url))
  const index = readFileSync(join(root, 'src', 'index.ts'), 'utf8')
  const guide = readFileSync(join(root, 'docs', 'migration', 'guide.md'), 'utf8')
  const names = [...index.matchAll(/export (?:type )?\{([^}]*)\}/g)]
    .flatMap(match => match[1].split(',').map(name => name.trim()).filter(Boolean))
  assert.equal(names.length, 131, '62 values and 69 types')
  assert.deepEqual(names.filter(name => !guide.includes(name)), [], 'exports missing from the guide')
})

test('component-pages: every component page carries the documentation template sections', () => {
  const root = fileURLToPath(new URL('..', import.meta.url))
  const dir = join(root, '.storybook-native')
  const pages = readdirSync(dir).filter(name => name.endsWith('.mdx') && name !== 'Tokens.mdx')
  assert.ok(pages.length >= 22, 'a component page is missing')
  for (const page of pages) {
    const text = readFileSync(join(dir, page), 'utf8')
    for (const section of ['## Markup', '## Classes and attributes', '## Accessible name and keyboard', '## Without JavaScript', '## Migrating from 0.7']) {
      assert.ok(text.includes(section), `${page} has no "${section}"`)
    }
    assert.ok(text.includes('<th>Owner</th>'), `${page} has no owner column`)
    assert.match(text, /```html\n/, `${page} has no copyable HTML`)
  }
})

test('measure-budget: the budgets are D-34 and D-35, and only a row over its budget is reported', () => {
  assert.deepEqual(BUDGETS, { stylesheet: 6656, simple: 1536, composite: 4608, combined: 16384 })
  const report = {
    rows: [
      { scenario: 'at the budget', gzip: 1536, budget: 1536 },
      { scenario: 'over the budget', gzip: 1537, budget: 1536 },
    ],
  }
  assert.deepEqual(overBudget(report), [{ scenario: 'over the budget', gzip: 1537, budget: 1536 }])
})
