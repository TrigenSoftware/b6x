import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  fieldset,
  label,
  legend
} from 'nanoviews'
import { Radio } from './Radio.ts'

const meta: Meta<{
  busy: boolean
  disabled: boolean
  onChange(): void
}> = {
  title: 'Components/Radio',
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
    onChange: fn()
  },
  render: props => (
    fieldset()(
      legend()('Size'),
      ...['Small', 'Medium', 'Large'].map(size => (
        label()(
          Radio({
            name: 'size',
            value: size,
            defaultChecked: size === 'Small',
            ...props
          }),
          size
        )
      ))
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

/**
 * Waiting for work in flight: it keeps focus, is announced as unavailable and takes no press. An
 * arrow key moves focus, and the choice stays
 */
export const Busy: Story = {
  args: {
    busy: true
  }
}
