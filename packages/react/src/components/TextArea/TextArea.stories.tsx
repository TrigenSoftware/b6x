import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TextArea } from './TextArea.tsx'

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    busy: {
      control: 'boolean'
    },
    readOnly: {
      control: 'boolean'
    },
    disabled: {
      control: 'boolean'
    }
  },
  args: {
    'aria-label': 'Note',
    placeholder: 'What changed?',
    busy: false,
    readOnly: false,
    disabled: false,
    onChange: fn()
  }
} satisfies Meta<typeof TextArea>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Nothing to change: it takes focus, and its text can be copied */
export const ReadOnly: Story = {
  args: {
    defaultValue: 'Rinsed the stems.',
    readOnly: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable and takes no text */
export const Busy: Story = {
  args: {
    defaultValue: 'Rinsed the stems.',
    busy: true
  }
}
