import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from './Button.tsx'

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    busy: {
      control: 'boolean'
    },
    disabled: {
      control: 'boolean'
    }
  },
  args: {
    busy: false,
    disabled: false,
    onClick: fn(),
    children: 'Save'
  }
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable and takes no press */
export const Busy: Story = {
  args: {
    busy: true
  }
}

/** The base keeps their places; the gap and the size of an icon are the application's */
export const StartAndEnd: Story = {
  args: {
    start: <span aria-hidden>←</span>,
    end: <span aria-hidden>→</span>
  }
}

/** A link drawn as a button: the base adds no look of its own */
export const Link: Story = {
  render: ({ busy }) => (
    <Button
      as='a'
      href='#docs'
      busy={busy}
    >
      Read the docs
    </Button>
  )
}
