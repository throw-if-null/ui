import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const ci = Boolean(process.env.CI)

// One fixed viewport, so popup placement and screenshots do not depend on the machine.
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: 'chromium' as const }],
  viewport: { width: 800, height: 600 },
  screenshotFailures: false,
  // The comparison tolerates a few mismatched pixels (D-33), as vitest.native-visual.config.ts
  // explains: runner antialiasing jitter on curved edges, capped at 64 of a 800x600 capture.
  expect: { toMatchScreenshot: { comparatorOptions: { allowedMismatchedPixels: 64 } } },
})

// Captures the legacy rendering, outside `npm test`. `legacy-dom` writes the rendered DOM of every
// story state to docs/migration/dom-baseline/. `legacy-visual` compares screenshots of the same
// states with the baselines in legacy-baseline/__screenshots__/. Font rendering differs between
// machines, so the screenshots are compared only in CI's Linux Chromium (D-09): elsewhere they are
// skipped unless UI_VISUAL=1.
export default defineConfig({
  plugins: [react()],
  test: {
    // A capture or a screenshot baseline is written only with --update, never as a side effect of
    // a comparison. Vitest reads this option from the root configuration only.
    update: 'none',
    projects: [
      {
        extends: true,
        test: {
          name: 'legacy-dom',
          include: ['legacy-baseline/dom.test.ts'],
          setupFiles: ['legacy-baseline/setup.ts'],
          browser: browser(),
        },
      },
      {
        extends: true,
        test: {
          name: 'legacy-visual',
          include: ['legacy-baseline/visual.test.ts'],
          setupFiles: ['legacy-baseline/setup.ts'],
          browser: browser(),
          provide: { legacyVisualEnabled: ci || process.env.UI_VISUAL === '1' },
        },
      },
    ],
  },
})
