import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { signal } from 'nanoviews/store'
import {
  fragment,
  h2,
  p,
  style,
  time
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type DatePickerProps,
  DatePicker
} from './DatePicker.ts'

// The day of a story does not move with the clock
const TODAY = '2026-10-31'
const YESTERDAY = '2026-10-30'
const FORMAT = new Intl.DateTimeFormat('en', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC'
})
// The look is the application's, and so are the padding, which is pressed too, and what stands beside the words
const CHIP = `
  .chip {
    gap: 8px;
    border-radius: 24px;
    padding: 12px 16px;
    background: #eee;
  }

  .chip:hover {
    background: #ddd;
  }

  .chip::after {
    border-block-end: 2px solid;
    border-inline-end: 2px solid;
    block-size: 6px;
    inline-size: 6px;
    rotate: 45deg;
    translate: 0 -2px;
    content: '';
  }
`

// The words are the application's
function getWords(day: string) {
  if (day === TODAY) {
    return 'Today'
  }

  return day === YESTERDAY ? 'Yesterday' : FORMAT.format(new Date(day))
}

function DatePickerRender(props: DatePickerProps) {
  const $value = signal(TODAY)
  // Emptied, it is the day it starts on again
  const $day = () => $value() || TODAY

  return (
    fragment(
      style()(CHIP),
      DatePicker({
        ...props,
        value: $value
      })(
        time({
          dateTime: $day
        })(
          () => getWords($day())
        )
      )
    )
  )
}

const meta: Meta<{
  'aria-label': string
  class?: string
  max: string
  busy: boolean
  disabled: boolean
  onInput(): void
}> = {
  title: 'Components/DatePicker',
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
    'aria-label': 'Day',
    max: TODAY,
    busy: false,
    disabled: false,
    onInput: fn()
  },
  render: props => DatePickerRender(props)
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** As an application draws it: all of it is pressed, its padding too */
export const Chip: Story = {
  args: {
    class: 'chip'
  }
}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and neither opens nor changes */
export const Busy: Story = {
  args: {
    busy: true
  }
}

/** Escape closes the calendar alone, and the next one the dialog */
export const InDialog: Story = {
  render: (props) => {
    const $open = signal(true)

    return (
      fragment(
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Add an update'
        ),
        Dialog({
          open: $open,
          onClose() {
            $open(false)
          },
          'aria-labelledby': 'update-title'
        })(
          h2({
            id: 'update-title'
          })(
            'Add an update'
          ),
          p()(
            'Watered: ',
            DatePickerRender(props)
          ),
          Button({
            onClick() {
              $open(false)
            }
          })(
            'Close'
          )
        )
      )
    )
  }
}
