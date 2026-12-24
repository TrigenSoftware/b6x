import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SkipLink } from './SkipLink.tsx'

const meta = {
  title: 'Components/SkipLink',
  component: SkipLink,
  parameters: {
    layout: 'fullscreen'
  },
  args: {
    href: '#main',
    children: 'Skip to content',
    onClick: fn()
  },
  render: props => (
    <>
      <SkipLink
        {...props}
        // Over the links it comes upon
        style={{
          background: 'Canvas'
        }}
      />
      <header>
        <nav aria-label='Garden'>
          <a href='#plants'>Plants</a>
          {' '}
          <a href='#notes'>Notes</a>
        </nav>
      </header>
      <main
        id='main'
        tabIndex={-1}
      >
        <h1>Basil</h1>
        <button>Water</button>
      </main>
    </>
  )
} satisfies Meta<typeof SkipLink>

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
