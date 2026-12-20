import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  Checkbox,
  Indeterminate
} from './Checkbox.tsx'

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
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
    <label htmlFor='accept'>
      <Checkbox
        id='accept'
        {...props}
      />
      Accept the terms
    </label>
  )
} satisfies Meta<typeof Checkbox>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** It stands for a group of boxes, some of them ticked */
export const Mixed: Story = {
  render: props => (
    <label htmlFor='all'>
      <Checkbox
        id='all'
        checked={Indeterminate}
        {...props}
      />
      All photos
    </label>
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
