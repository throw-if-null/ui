import { defineConfig } from 'vite'

// Builds the entry into dist/, one module per source module, so that a consumer loads only the
// modules it imports. dist/styles.css comes from vite.styles.config.ts, so that importing the
// package has no side effects. The Storybook in .storybook-native/ loads this file too: a plugin
// or option added here, except under `build`, also applies to it.
export default defineConfig({
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'] },
    rolldownOptions: {
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
        // Vite's minification of an ES library, except that classes and functions keep their
        // names, so that YesteryearError is named in the console and in stack traces.
        minify: { compress: true, mangle: { keepNames: true }, codegen: false },
      },
    },
    sourcemap: true,
  },
})
