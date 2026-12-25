import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { option } from 'nanoviews'
import { Select } from './Select.ts'

const meta: Meta<{
  'aria-label': string
  defaultValue: string
  busy: boolean
  disabled: boolean
  onChange(): void
}> = {
  title: 'Components/Select',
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
    'aria-label': 'Sort by',
    defaultValue: 'new',
    busy: false,
    disabled: false,
    onChange: fn()
  },
  render: props => (
    Select(props)(
      option({
        value: 'new'
      })(
        'Newest first'
      ),
      option({
        value: 'old'
      })(
        'Oldest first'
      ),
      option({
        value: 'name'
      })(
        'By name'
      )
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

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and neither opens nor changes */
export const Busy: Story = {
  args: {
    busy: true
  }
}
