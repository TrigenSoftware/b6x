import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton
} from '../Dialog/index.ts'
import {
  type DatePickerProps,
  DatePicker
} from './DatePicker.tsx'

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

function DatePickerRender({
  value: initialValue,
  onChange,
  ...props
}: DatePickerProps) {
  const [value, setValue] = useState(initialValue as string)

  return (
    <>
      <style>
        {CHIP}
      </style>
      <DatePicker
        {...props}
        value={value}
        onChange={(event) => {
          onChange?.(event)
          // Emptied, it is the day it starts on again
          setValue(event.target.value || TODAY)
        }}
      >
        <time dateTime={value}>
          {getWords(value)}
        </time>
      </DatePicker>
    </>
  )
}

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['children', 'value']
    }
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
    value: TODAY,
    max: TODAY,
    busy: false,
    disabled: false,
    onChange: fn(),
    children: 'Today'
  },
  render: DatePickerRender
} satisfies Meta<typeof DatePicker>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** As an application draws it: all of it is pressed, its padding too */
export const Chip: Story = {
  args: {
    className: 'chip'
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
  render: function InDialogRender(props) {
    const [open, setOpen] = useState(true)

    return (
      <>
        <Button
          onClick={() => setOpen(true)}
          aria-haspopup='dialog'
        >
          Add an update
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby='update-title'
        >
          <h2 id='update-title'>Add an update</h2>
          <p>
            Watered:
            {' '}
            <DatePickerRender {...props}/>
          </p>
          <DialogCloseButton as={Button}>Close</DialogCloseButton>
        </Dialog>
      </>
    )
  }
}
