import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  Indeterminate,
  label
} from 'nanoviews'
import { Checkbox } from './Checkbox.ts'

const meta: Meta<{
  defaultChecked?: boolean
  busy: boolean
  disabled: boolean
  onChange(): void
}> = {
  title: 'Components/Checkbox',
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
    label({
      for: 'accept'
    })(
      Checkbox({
        id: 'accept',
        ...props
      }),
      'Accept the terms'
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** It stands for a group of boxes, some of them ticked */
export const Mixed: Story = {
  render: props => (
    label({
      for: 'all'
    })(
      Checkbox({
        id: 'all',
        checked: Indeterminate,
        ...props
      }),
      'All photos'
    )
  )
}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable and takes no press */
export const Busy: Story = {
  args: {
    defaultChecked: true,
    busy: true
  }
}
