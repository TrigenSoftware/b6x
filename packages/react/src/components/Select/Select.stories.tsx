import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select } from './Select.tsx'

const meta = {
  title: 'Components/Select',
  component: Select,
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['children']
    }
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
    onChange: fn(),
    children: (
      <>
        <option value='new'>Newest first</option>
        <option value='old'>Oldest first</option>
        <option value='name'>By name</option>
      </>
    )
  }
} satisfies Meta<typeof Select>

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
