import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Builds dist/styles.css and the font files it references.
export default defineConfig({
  // Relative font URLs, so dist/styles.css works wherever the consumer serves it from.
  base: './',
  plugins: [
    {
      name: 'space-mono-license',
      // The SIL Open Font License requires its text to ship with redistributed font files.
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'fonts/space-mono-LICENSE.txt',
          source: readFileSync(new URL('./node_modules/@fontsource/space-mono/LICENSE', import.meta.url), 'utf8'),
        })
      },
    },
  ],
  build: {
    emptyOutDir: false,
    rolldownOptions: {
      input: 'src/styles.css',
      output: {
        assetFileNames: asset => asset.names.some(name => name.endsWith('.css')) ? 'styles.css' : 'fonts/[name][extname]',
      },
    },
  },
})
