import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { FileInput } from './FileInput.ts'

const meta: Meta<{
  'aria-label': string
  accept: string
  maxSize: number
  multiple?: boolean
  busy: boolean
  disabled: boolean
  onChange(): void
  onRefuse(): void
}> = {
  title: 'Components/FileInput',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    accept: {
      control: 'text'
    },
    maxSize: {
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
    'aria-label': 'Photo',
    accept: 'image/*',
    maxSize: 5_000_000,
    busy: false,
    disabled: false,
    onChange: fn(),
    onRefuse: fn()
  },
  render: FileInput
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Several at once: those over `maxSize` are refused, and the others are taken */
export const Multiple: Story = {
  args: {
    'aria-label': 'Photos',
    multiple: true
  }
}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and takes neither a press nor a drop */
export const Busy: Story = {
  args: {
    busy: true
  }
}
