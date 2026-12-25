import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  computed,
  signal
} from 'nanoviews/store'
import {
  fragment,
  span
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import { Status } from './Status.ts'

const meta: Meta<{
  children: string
}> = {
  title: 'Components/Status',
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
  },
  render: ({ children }) => (
    Status()(
      children
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** A mark of the application's beside the words: it is seen and not heard */
export const WithMark: Story = {
  render: () => (
    Status()(
      span({
        'aria-hidden': 'true'
      })(
        '⏳'
      ),
      ' Saving…'
    )
  ),
  parameters: {
    controls: {
      exclude: ['children']
    }
  }
}

/** A message for what the eye sees anyway: each press is heard, and focus stays on the button */
export const Hidden: Story = {
  render: () => {
    const $count = signal(0)

    return (
      fragment(
        Button({
          onClick() {
            $count($count() + 1)
          }
        })(
          'Add a plant'
        ),
        ' ',
        $count,
        VisuallyHidden({
          as: Status
        })(
          computed(() => ($count() > 0 ? `Plants in the garden: ${$count()}` : ''))
        )
      )
    )
  },
  parameters: {
    controls: {
      exclude: ['children']
    }
  }
}
