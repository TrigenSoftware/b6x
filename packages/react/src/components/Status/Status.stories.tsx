import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../Button/index.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import { Status } from './Status.tsx'

const meta = {
  title: 'Components/Status',
  component: Status,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    children: {
      control: 'text'
    }
  },
  args: {
    children: 'Saving…'
  }
} satisfies Meta<typeof Status>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** A mark of the application's beside the words: it is seen and not heard */
export const WithMark: Story = {
  args: {
    children: (
      <>
        <span aria-hidden>⏳</span>
        {' '}
        Saving…
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['children']
    }
  }
}

/** A message for what the eye sees anyway: each press is heard, and focus stays on the button */
export const Hidden: Story = {
  render: function Render() {
    const [count, setCount] = useState(0)

    return (
      <>
        <Button onClick={() => setCount(count + 1)}>
          Add a plant
        </Button>
        {' '}
        {count}
        <VisuallyHidden as={Status}>
          {count > 0 && `Plants in the garden: ${count}`}
        </VisuallyHidden>
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['children']
    }
  }
}
