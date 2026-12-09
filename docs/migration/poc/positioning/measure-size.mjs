// Size measurement of the UI-029 positioning PoC. It bundles each candidate the way a controller
// would import it — the local module alone, and the @floating-ui/dom glue with the middleware the
// three widgets need — through `vite build` with the default minifier, then reports the raw and the
// `gzip -9` size of each candidate's emitted JavaScript, the way scripts/measure.mjs measures:
//
//   node docs/migration/poc/positioning/measure-size.mjs
//
// The bundles are written to a temporary directory outside the repository. Vite is the toolchain of
// the package, so both candidates pass through the same minifier.
import { gzipSync } from 'node:zlib'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { build } from 'vite'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const CANDIDATES = {
  local: join(HERE, 'local-positioning.mjs'),
  floating: join(HERE, 'floating-positioning.mjs'),
}

const outRoot = mkdtempSync(join(tmpdir(), 'ui-029-positioning-'))
try {
  const rows = []
  for (const [name, entry] of Object.entries(CANDIDATES)) {
    const outDir = join(outRoot, name)
    await build({
      root: HERE,
      logLevel: 'error',
      build: {
        outDir,
        emptyOutDir: true,
        minify: true,
        rollupOptions: {
          // The entry's exports are the controller-facing API; nothing imports them, so without
          // 'strict' the whole module is tree-shaken away.
          preserveEntrySignatures: 'strict',
          input: entry,
          output: {
            format: 'es',
            entryFileNames: `${name}.js`,
            chunkFileNames: `${name}-[hash].js`,
          },
        },
      },
    })
    const files = readdirSync(outDir).filter(file => file.endsWith('.js')).map(file => join(outDir, file))
    const raw = files.reduce((total, file) => total + statSync(file).size, 0)
    const gzip = files.reduce((total, file) => total + gzipSync(readFileSync(file), { level: 9 }).length, 0)
    rows.push({ name, files, raw, gzip })
  }
  for (const row of rows) {
    console.log(`${row.name.padEnd(10)} raw ${(row.raw / 1024).toFixed(2)} KB  gzip ${(row.gzip / 1024).toFixed(2)} KB  (${row.files.length} chunk in ${row.name})`)
  }
} finally {
  rmSync(outRoot, { recursive: true, force: true })
}
