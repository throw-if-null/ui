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
import { checkGate } from './gate.mjs'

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

test('gate-verdict: a required check passes only when its latest run concluded successfully', () => {
  const run = (name, status, conclusion, at = '2026-12-18T00:00:00Z') => ({ name, status, conclusion, started_at: at, completed_at: at })
  // Every required check concluded successfully.
  assert.deepEqual(
    checkGate([run('check', 'completed', 'success'), run('compare', 'completed', 'success')], ['check', 'compare']),
    { verdict: 'pass' },
  )
  // A missing or unconcluded check keeps the gate waiting.
  assert.equal(checkGate([run('compare', 'completed', 'success')], ['check', 'compare']).verdict, 'wait')
  assert.equal(checkGate([run('check', 'in_progress', null)], ['check']).verdict, 'wait')
  // Any other conclusion fails at once.
  assert.equal(checkGate([run('check', 'completed', 'failure')], ['check']).verdict, 'fail')
  assert.equal(checkGate([run('check', 'completed', 'cancelled')], ['check']).verdict, 'fail')
  // A re-run decides: the latest of two runs of one name wins.
  const reRun = [
    run('check', 'completed', 'failure', '2026-12-18T00:00:00Z'),
    run('check', 'completed', 'success', '2026-12-18T00:01:00Z'),
  ]
  assert.deepEqual(checkGate(reRun, ['check']), { verdict: 'pass' })
  assert.deepEqual(checkGate([...reRun].reverse(), ['check']), { verdict: 'pass' })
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
  const dist = mkdtempSync(join(tmpdir(), 'y2-measure-'))
  try {
    mkdirSync(join(dist, 'toggle'), { recursive: true })
    mkdirSync(join(dist, 'yesteryear-error'), { recursive: true })
    mkdirSync(join(dist, 'themes'), { recursive: true })
    writeFileSync(join(dist, 'yesteryear-error', 'yesteryear-error.js'), 'export class YesteryearError {}\n')
    writeFileSync(join(dist, 'toggle', 'toggle.js'), 'import { YesteryearError } from "../yesteryear-error/yesteryear-error.js"\nexport const mark = Symbol.for("@throw-if-null/yesteryear:toggle")\n')
    writeFileSync(join(dist, 'themes', 'retro.js'), 'export const retroPalettes = {}\n')
    const graph = moduleGraph(join(dist, 'toggle', 'toggle.js'))
    assert.equal(graph.length, 2)
    assert.match(graph[0], /toggle[\\/]toggle\.js$/)
    assert.match(graph[1], /yesteryear-error[\\/]yesteryear-error\.js$/)
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
})

test('measure-report: the report carries the stylesheet, the controller graphs and the fonts', () => {
  const dist = mkdtempSync(join(tmpdir(), 'y2-measure-'))
  try {
    mkdirSync(join(dist, 'toggle'), { recursive: true })
    mkdirSync(join(dist, 'dialog'), { recursive: true })
    mkdirSync(join(dist, 'alert-dialog'), { recursive: true })
    mkdirSync(join(dist, 'toggle-group'), { recursive: true })
    mkdirSync(join(dist, 'toast'), { recursive: true })
    mkdirSync(join(dist, 'dropdown-menu'), { recursive: true })
    mkdirSync(join(dist, 'select'), { recursive: true })
    mkdirSync(join(dist, 'sheet'), { recursive: true })
    mkdirSync(join(dist, 'slider'), { recursive: true })
    mkdirSync(join(dist, 'tooltip'), { recursive: true })
    mkdirSync(join(dist, 'toolbar'), { recursive: true })
    mkdirSync(join(dist, 'docked-panel'), { recursive: true })
    mkdirSync(join(dist, 'positioning'), { recursive: true })
    mkdirSync(join(dist, 'controller-lifecycle'), { recursive: true })
    mkdirSync(join(dist, 'yesteryear-error'), { recursive: true })
    mkdirSync(join(dist, 'fonts'), { recursive: true })
    writeFileSync(join(dist, 'styles.css'), '@layer y2 {}\n')
    writeFileSync(join(dist, 'yesteryear-error', 'yesteryear-error.js'), 'export class YesteryearError {}\n')
    writeFileSync(join(dist, 'controller-lifecycle', 'controller-lifecycle.js'), 'import { YesteryearError } from "../yesteryear-error/yesteryear-error.js"\n')
    writeFileSync(join(dist, 'toggle', 'toggle.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'dialog', 'dialog.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'alert-dialog', 'alert-dialog.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'toggle-group', 'toggle-group.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'toast', 'toast.js'), 'import { YesteryearError } from "../yesteryear-error/yesteryear-error.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'dropdown-menu', 'dropdown-menu.js'), 'import { YesteryearError } from "../yesteryear-error/yesteryear-error.js"\nimport { positionPopup } from "../positioning/positioning.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'select', 'select.js'), 'import { YesteryearError } from "../yesteryear-error/yesteryear-error.js"\nimport { positionPopup } from "../positioning/positioning.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'sheet', 'sheet.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'slider', 'slider.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'tooltip', 'tooltip.js'), 'import { YesteryearError } from "../yesteryear-error/yesteryear-error.js"\nimport { positionPopup } from "../positioning/positioning.js"\nimport { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'toolbar', 'toolbar.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'docked-panel', 'docked-panel.js'), 'import { createControllerLifecycle } from "../controller-lifecycle/controller-lifecycle.js"\n')
    writeFileSync(join(dist, 'positioning', 'positioning.js'), 'export const place = () => {}\n')
    writeFileSync(join(dist, 'fonts', 'space-mono-latin-400-normal.woff2'), 'w')
    writeFileSync(join(dist, 'fonts', 'space-mono-latin-ext-400-normal.woff2'), 'w')
    assert.deepEqual(measure(dist).rows.map(row => row.scenario), [
      'dist/styles.css (tokens, both themes, all components)',
      'Toggle graph (toggle.js, controller-lifecycle.js, yesteryear-error.js)',
      'Dialog graph (dialog.js, controller-lifecycle.js, yesteryear-error.js)',
      'Alert dialog graph (alert-dialog.js, controller-lifecycle.js, yesteryear-error.js)',
      'ToggleGroup graph (toggle-group.js, controller-lifecycle.js, yesteryear-error.js)',
      'Toast graph (toast.js, controller-lifecycle.js, yesteryear-error.js)',
      'DropdownMenu graph (dropdown-menu.js, positioning.js, controller-lifecycle.js, yesteryear-error.js)',
      'Select graph (select.js, positioning.js, controller-lifecycle.js, yesteryear-error.js)',
      'Sheet graph (sheet.js, controller-lifecycle.js, yesteryear-error.js)',
      'Slider graph (slider.js, controller-lifecycle.js, yesteryear-error.js)',
      'Tooltip graph (tooltip.js, positioning.js, controller-lifecycle.js, yesteryear-error.js)',
      'Toolbar graph (toolbar.js, controller-lifecycle.js, yesteryear-error.js)',
      'DockedPanel graph (docked-panel.js, controller-lifecycle.js, yesteryear-error.js)',
      'All twelve controllers, shared modules once',
    ])
    const { fonts } = measure(dist)
    assert.equal(fonts.all.files.length, 2)
    assert.equal(fonts.latin.files.length, 1)
    // The combined row counts every shared module once: twelve graphs whose union is fifteen
    // modules (twelve controller entries, the lifecycle, yesteryear-error, and the three popups' shared
    // positioning).
    assert.equal(measure(dist).rows[13].files.length, 15)
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
})

