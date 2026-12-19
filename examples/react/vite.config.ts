import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// The fixture imports the package root the way a consumer does. The alias resolves the specifier
// to the repo's build output; an installed consumer resolves it through the package's `exports`.
// `server.fs.allow` lets a manual `vite` run in this folder serve the aliased modules too.
export default defineConfig({
  resolve: {
    alias: {
      '@throw-if-null/yesteryear': fileURLToPath(new URL('../../dist/index.js', import.meta.url)),
    },
  },
  server: {
    fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] },
  },
})
