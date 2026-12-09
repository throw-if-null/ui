import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The fixture imports the native entry the way a consumer names it. Until cutover the entry is
// outside the package's `exports` (D-25), so the alias resolves the specifier to the repo's build
// output; an installed consumer maps the same specifier to the package's `dist/native/native.js`.
// `server.fs.allow` lets a manual `vite` run in this folder serve the aliased modules too.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@throw-if-null/ui/native': fileURLToPath(new URL('../../dist/native/native.js', import.meta.url)),
    },
  },
  server: {
    fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] },
  },
})
