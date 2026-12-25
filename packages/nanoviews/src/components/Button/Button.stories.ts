import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  a,
  span
} from 'nanoviews'
import { Button } from './Button.ts'

const meta: Meta<{
  busy: boolean
  disabled: boolean
  onClick(): void
}> = {
  title: 'Components/Button',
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
    onClick: fn()
  },
  render: props => (
    Button(props)(
      'Save'
    )
  )
}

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
  render: props => (
    Button({
      ...props,
      start: span({
        'aria-hidden': 'true'
      })(
        '←'
      ),
      end: span({
        'aria-hidden': 'true'
      })(
        '→'
      )
    })(
      'Save'
    )
  )
}

/** A link drawn as a button: the base adds no look of its own */
export const Link: Story = {
  render: ({ busy }) => (
    Button({
      as: a,
      href: '#docs',
      busy
    })(
      'Read the docs'
    )
  )
}
