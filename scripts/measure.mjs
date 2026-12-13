// Measures the payload of the built package against the payload budgets:
//
//   npm run build
//   npm run measure
//
// It reports the raw and the `gzip -9` size (D-04: no new dependency, so zlib at level 9) of
// dist/styles.css, of the selective module graph of each implemented controller in dist/native
// (its entry module plus every module its relative imports reach), of the two graphs combined
// with their shared modules counted once, and of the shipped fonts. The budgets are D-10,
// confirmed from the vertical slice by D-26; a budget that the slice cannot measure yet stays
// provisional there. The command is repeatable, not a CI gate: UI-050 decides about a size gate.
import { gzipSync } from 'node:zlib'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** The length of the `gzip -9` form of `data`, in bytes. */
export function gzipSize(data) {
  return gzipSync(data, { level: 9 }).length
}

/** Bytes as `1.5 KB`, with the one decimal the payload tables use. */
export function formatKib(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`
}

/**
 * The module graph of one built module in dist/native: the module itself and, breadth first,
 * every module its relative `.js` imports reach. Returns absolute paths, sorted.
 */
export function moduleGraph(entry) {
  const graph = [entry]
  for (let index = 0; index < graph.length; index += 1) {
    const source = readFileSync(graph[index], 'utf8')
    for (const specifier of source.matchAll(/['"](\.[^'"]*\.js)['"]/g)) {
      const imported = resolve(dirname(graph[index]), specifier[1])
      if (statSync(imported).isFile() && !graph.includes(imported)) graph.push(imported)
    }
  }
  return graph.sort()
}

/**
 * The payload report of a built package: one row per scenario, and the font payload. Each row
 * carries the raw and the gzip size of the scenario's files, minified builds, in bytes.
 */
export function measure(dist) {
  const stylesheetSize = sizes([join(dist, 'styles.css')])
  const toggleGraph = moduleGraph(join(dist, 'native', 'toggle', 'toggle.js'))
  const dialogGraph = moduleGraph(join(dist, 'native', 'dialog', 'dialog.js'))
  const alertDialogGraph = moduleGraph(join(dist, 'native', 'alert-dialog', 'alert-dialog.js'))
  const toggleGroupGraph = moduleGraph(join(dist, 'native', 'toggle-group', 'toggle-group.js'))
  const toastGraph = moduleGraph(join(dist, 'native', 'toast', 'toast.js'))
  const menuGraph = moduleGraph(join(dist, 'native', 'dropdown-menu', 'dropdown-menu.js'))
  const selectGraph = moduleGraph(join(dist, 'native', 'select', 'select.js'))
  const sheetGraph = moduleGraph(join(dist, 'native', 'sheet', 'sheet.js'))
  const tooltipGraph = moduleGraph(join(dist, 'native', 'tooltip', 'tooltip.js'))
  const toolbarGraph = moduleGraph(join(dist, 'native', 'toolbar', 'toolbar.js'))
  const dockedPanelGraph = moduleGraph(join(dist, 'native', 'docked-panel', 'docked-panel.js'))
  const toggle = sizes(toggleGraph)
  const dialog = sizes(dialogGraph)
  const alertDialog = sizes(alertDialogGraph)
  const toggleGroup = sizes(toggleGroupGraph)
  const toast = sizes(toastGraph)
  const menu = sizes(menuGraph)
  const select = sizes(selectGraph)
  const sheet = sizes(sheetGraph)
  const tooltip = sizes(tooltipGraph)
  const toolbar = sizes(toolbarGraph)
  const dockedPanel = sizes(dockedPanelGraph)
  const combined = sizes([...new Set([...toggleGraph, ...dialogGraph, ...alertDialogGraph, ...toggleGroupGraph, ...toastGraph, ...menuGraph, ...selectGraph, ...sheetGraph, ...tooltipGraph, ...toolbarGraph, ...dockedPanelGraph])])
  const fonts = fontSizes(join(dist, 'fonts'))
  return {
    rows: [
      { scenario: 'dist/styles.css (tokens, both themes, all components)', ...stylesheetSize },
      { scenario: 'Toggle graph (toggle.js, controller-lifecycle.js, ui-error.js)', ...toggle },
      { scenario: 'Dialog graph (dialog.js, controller-lifecycle.js, ui-error.js)', ...dialog },
      { scenario: 'Alert dialog graph (alert-dialog.js, controller-lifecycle.js, ui-error.js)', ...alertDialog },
      { scenario: 'ToggleGroup graph (toggle-group.js, controller-lifecycle.js, ui-error.js)', ...toggleGroup },
      { scenario: 'Toast graph (toast.js, controller-lifecycle.js, ui-error.js)', ...toast },
      { scenario: 'DropdownMenu graph (dropdown-menu.js, positioning.js, controller-lifecycle.js, ui-error.js)', ...menu },
      { scenario: 'Select graph (select.js, positioning.js, controller-lifecycle.js, ui-error.js)', ...select },
      { scenario: 'Sheet graph (sheet.js, controller-lifecycle.js, ui-error.js)', ...sheet },
      { scenario: 'Tooltip graph (tooltip.js, positioning.js, controller-lifecycle.js, ui-error.js)', ...tooltip },
      { scenario: 'Toolbar graph (toolbar.js, controller-lifecycle.js, ui-error.js)', ...toolbar },
      { scenario: 'DockedPanel graph (docked-panel.js, controller-lifecycle.js, ui-error.js)', ...dockedPanel },
      { scenario: 'All eleven controllers, shared modules once', ...combined },
    ],
    fonts,
  }
}

function sizes(files) {
  const raw = files.reduce((total, file) => total + statSync(file).size, 0)
  const gzip = files.reduce((total, file) => total + gzipSize(readFileSync(file)), 0)
  return { files: files.map(file => relative(ROOT, file)), raw, gzip }
}

/** The shipped font payload: all files, and the Latin subsets a retro page downloads. */
export function fontSizes(fonts) {
  const woff2 = readdirSync(fonts).filter(name => name.endsWith('.woff2'))
  const latin = woff2.filter(name => /-latin-\d/.test(name))
  return {
    all: sizes(woff2.map(name => join(fonts, name))),
    latin: sizes(latin.map(name => join(fonts, name))),
  }
}

function missing(path, built) {
  if (!statSync(path, { throwIfNoEntry: false })) {
    throw new Error(`${relative(ROOT, path)} is missing: run \`${built}\` first.`)
  }
}

function main() {
  missing(join(ROOT, 'dist', 'styles.css'), 'npm run build')
  missing(join(ROOT, 'dist', 'native', 'native.js'), 'npm run build')
  const report = measure(join(ROOT, 'dist'))
  const width = Math.max(...report.rows.map(row => row.scenario.length))
  console.log('Payload of the built package, minified, gzip -9:\n')
  for (const row of report.rows) {
    console.log(`${row.scenario.padEnd(width)}  raw ${formatKib(row.raw).padStart(8)}  gzip ${formatKib(row.gzip).padStart(8)}`)
  }
  console.log(`\nFonts, shipped woff2: ${formatKib(report.fonts.all.raw)} in ${report.fonts.all.files.length} files.`)
  console.log(`Fonts a Latin retro page downloads: ${formatKib(report.fonts.latin.raw)} in ${report.fonts.latin.files.length} files.`)
}

// Not run on import, so the exported functions stay testable without dist/.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
