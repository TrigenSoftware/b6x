import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { RangeInput } from './RangeInput.tsx'

const meta = {
  title: 'Components/RangeInput',
  component: RangeInput,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    min: {
      control: 'number'
    },
    max: {
      control: 'number'
    },
    step: {
      control: 'number'
    },
    busy: {
      control: 'boolean'
    },
    disabled: {
      control: 'boolean'
    }
  },
  args: {
    'aria-label': 'Volume',
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 40,
    busy: false,
    disabled: false,
    onChange: fn()
  }
} satisfies Meta<typeof RangeInput>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The thumb goes from one step to the next */
export const Stepped: Story = {
  args: {
    'aria-label': 'Water, in litres',
    max: 2,
    step: 0.25,
    defaultValue: 0.5
  }
}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and its thumb does not move */
export const Busy: Story = {
  args: {
    busy: true
  }
}
