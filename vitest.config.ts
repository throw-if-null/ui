import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

// Every story is a test: Storybook renders it in a real browser, runs its play function, and
// checks it with the accessibility addon (D-09).
export default defineConfig({
  plugins: [storybookTest({ configDir: '.storybook-native', storybookUrl: 'http://localhost:6007' })],
  test: {
    name: 'storybook',
    // The stories emulate media and drive the browser through CDP (DockedPanel's reduced motion,
    // for example), which Vitest allows only with both API permissions.
    api: { allowWrite: true, allowExec: true },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' as const }],
    },
  },
})
