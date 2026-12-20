import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Radio } from './Radio.tsx'

const meta = {
  title: 'Components/Radio',
  component: Radio,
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
    <fieldset>
      <legend>Size</legend>
      {['Small', 'Medium', 'Large'].map(size => (
        <label key={size}>
          <Radio
            name='size'
            value={size}
            defaultChecked={size === 'Small'}
            {...props}
          />
          {size}
        </label>
      ))}
    </fieldset>
  )
} satisfies Meta<typeof Radio>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/**
 * Waiting for work in flight: it keeps focus, is announced as unavailable and takes no press. An
 * arrow key moves focus, and the choice stays
 */
export const Busy: Story = {
  args: {
    busy: true
  }
}
