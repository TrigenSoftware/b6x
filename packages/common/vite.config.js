import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'

export default defineConfig({
  test: {
    setupFiles: './test/setup.ts',
    browser: {
      enabled: true,
      provider: playwright({
        launchOptions: {
          // A dialog measures the scrollbar of the page
          ignoreDefaultArgs: ['--hide-scrollbars']
        }
      }),
      headless: true,
      screenshotFailures: true,
      screenshotDirectory: './__screenshots__',
      instances: [
        {
          browser: 'chromium',
          viewport: {
            width: 1280,
            height: 720
          }
        }
      ]
    },
    exclude: [...configDefaults.exclude, './package'],
    coverage: {
      provider: 'v8',
      reporter: ['lcovonly', 'text'],
      include: ['src/**/*'],
      exclude: ['**/*.css', '**/*.mock.*', '**/*.spec.*']
    }
  }
})
