import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds the JS entry. dist/styles.css comes from vite.styles.config.ts, so that importing the
// package has no side effects.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rolldownOptions: {
      external: [/^react(\/|$)/, /^react-dom(\/|$)/, /^@base-ui\/react(\/|$)/],
    },
    sourcemap: true,
  },
})
