import type { Preview } from '@nanoviews/storybook'

const preview: Preview = {
  parameters: {
    actions: {
      argTypesRegex: '^on[A-Z].*'
    }
  }
}

export default preview
