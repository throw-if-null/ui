import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

// Both Storybooks run their stories in the same browser (D-09).
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: 'chromium' as const }],
})

// Every story is a test: Storybook renders it in a real browser, runs its play function, and
// checks it with the accessibility addon. `storybook` runs the React stories of .storybook/,
// `storybook-native` the framework-free stories of .storybook-native/.
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir: '.storybook' })],
        test: { name: 'storybook', browser: browser() },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: '.storybook-native', storybookUrl: 'http://localhost:6007' })],
        test: { name: 'storybook-native', browser: browser() },
      },
    ],
  },
})
