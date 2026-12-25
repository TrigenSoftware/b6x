import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  a,
  button,
  fragment,
  h1,
  header,
  main,
  nav
} from 'nanoviews'
import { fn } from 'storybook/test'
import { SkipLink } from './SkipLink.ts'

const meta: Meta<{
  href: `#${string}`
  onClick(event: Event): void
}> = {
  title: 'Components/SkipLink',
  parameters: {
    layout: 'fullscreen'
  },
  args: {
    href: '#main',
    onClick: fn()
  },
  render: props => fragment(
    SkipLink({
      ...props,
      // Over the links it comes upon
      style: {
        background: 'Canvas'
      }
    })(
      'Skip to content'
    ),
    header()(
      nav({
        'aria-label': 'Garden'
      })(
        a({
          href: '#plants'
        })(
          'Plants'
        ),
        ' ',
        a({
          href: '#notes'
        })(
          'Notes'
        )
      )
    ),
    main({
      id: 'main',
      tabIndex: -1
    })(
      h1()('Basil'),
      button()('Water')
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

/** Out of sight: Tab brings it, Enter moves focus to the contents, and the next Tab goes to Water */
export const Default: Story = {}

/** It comes over what the page starts with and moves nothing */
export const Focused: Story = {
  play: async ({ userEvent }) => {
    await userEvent.tab()
  }
}
