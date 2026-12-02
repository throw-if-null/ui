import { defineConfig } from 'vite'

// Builds the framework-free entry into dist/native/, one module per source module, so that a
// consumer loads only the modules it imports. Runs after the legacy build, which empties dist/.
// The native Storybook loads this file too: a plugin or option added here, except under `build`,
// also applies to it.
export default defineConfig({
  build: {
    outDir: 'dist/native',
    lib: { entry: 'src/native.ts', formats: ['es'] },
    rolldownOptions: {
      // External, so that an import of them stays visible in the output, where
      // src/native.test.mjs finds it, instead of being bundled.
      external: [/^react(\/|$)/, /^react-dom(\/|$)/, /^@base-ui\/react(\/|$)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
        // Vite's minification of an ES library, except that classes and functions keep their
        // names, so that UiError is named in the console and in stack traces.
        minify: { compress: true, mangle: { keepNames: true }, codegen: false },
      },
    },
    sourcemap: true,
  },
})
