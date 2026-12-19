import { defineConfig } from '@trigen/oxlint'
import baseConfig from '@trigen/oxlint-config'
import testConfig from '@trigen/oxlint-config/test'

export default defineConfig({
  ignorePatterns: [
    '**/dist/',
    '**/package/',
    '**/coverage/',
    '**/storybook-static/'
  ],
  options: {
    typeAware: true,
    typeCheck: true
  },
  env: {
    browser: true
  },
  extends: [
    baseConfig,
    testConfig
  ],
  overrides: [
    {
      files: ['**/.size-limit.js'],
      plugins: ['import'],
      rules: {
        'import/no-default-export': 'off',
        'import/no-anonymous-default-export': 'off'
      }
    }
  ]
})
