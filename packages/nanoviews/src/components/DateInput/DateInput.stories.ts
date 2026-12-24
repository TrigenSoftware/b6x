import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import type { DateInputType } from '@b6x/common'
import { fn } from 'storybook/test'
import { DateInput } from './DateInput.ts'

const meta: Meta<{
  'aria-label': string
  type?: DateInputType
  defaultValue?: string
  busy: boolean
  disabled: boolean
  onInput(): void
}> = {
  title: 'Components/DateInput',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    type: {
      control: 'inline-radio',
      options: ['date', 'time', 'datetime-local']
    },
    busy: {
      control: 'boolean'
    },
    disabled: {
      control: 'boolean'
    }
  },
  args: {
    'aria-label': 'Day',
    busy: false,
    disabled: false,
    onInput: fn()
  },
  render: DateInput
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Filled: Story = {
  args: {
    defaultValue: '2026-10-31'
  }
}

export const Time: Story = {
  args: {
    'aria-label': 'Time',
    type: 'time',
    defaultValue: '10:30'
  }
}

export const DayAndTime: Story = {
  args: {
    'aria-label': 'Day and time',
    type: 'datetime-local',
    defaultValue: '2026-10-31T10:30'
  }
}

export const Disabled: Story = {
  args: {
    defaultValue: '2026-10-31',
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and neither opens nor changes */
export const Busy: Story = {
  args: {
    defaultValue: '2026-10-31',
    busy: true
  }
}
