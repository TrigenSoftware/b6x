import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { RangeInput } from './RangeInput.ts'

const meta: Meta<{
  'aria-label': string
  min: number
  max: number
  step: number
  defaultValue: string
  busy: boolean
  disabled: boolean
  onInput(): void
}> = {
  title: 'Components/RangeInput',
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
    defaultValue: '40',
    busy: false,
    disabled: false,
    onInput: fn()
  },
  render: RangeInput
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The thumb goes from one step to the next */
export const Stepped: Story = {
  args: {
    'aria-label': 'Water, in litres',
    max: 2,
    step: 0.25,
    defaultValue: '0.5'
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
