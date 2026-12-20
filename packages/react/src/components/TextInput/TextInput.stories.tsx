import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TextInput } from './TextInput.tsx'

const meta = {
  title: 'Components/TextInput',
  component: TextInput,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'tel', 'url', 'search', 'number']
    },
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
    'aria-label': 'Name',
    placeholder: 'Full name',
    busy: false,
    readOnly: false,
    disabled: false,
    onChange: fn()
  }
} satisfies Meta<typeof TextInput>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Number: Story = {
  args: {
    'aria-label': 'Amount',
    placeholder: '0',
    type: 'number'
  }
}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Nothing to change: it takes focus, and its text can be copied */
export const ReadOnly: Story = {
  args: {
    defaultValue: 'Ada Lovelace',
    readOnly: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable and takes no text */
export const Busy: Story = {
  args: {
    defaultValue: 'Ada Lovelace',
    busy: true
  }
}
