import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../Button/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type ToastProps,
  Toast,
  ToastButton,
  Toaster
} from './Toaster.tsx'

// The look and the place are the application's
const LOOK = `
  .toaster {
    inset-block: auto 16px;
  }

  .toast {
    margin-block-start: 8px;
    border: 1px solid;
    background: Canvas;
    padding: 8px 12px;
  }
`
// And so is the motion. Pulled aside by a finger, it goes on that way, and fades too
const FADE = `
  .fade {
    transition:
      opacity 200ms ease-out,
      translate 200ms ease-out;
  }

  .fade[data-hiding] {
    opacity: 0;
  }

  @starting-style {
    .fade {
      opacity: 0;
      translate: 0 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fade {
      transition: none;
    }
  }
`

function MessagesRender({
  className,
  duration,
  onClose,
  ...props
}: ToastProps) {
  const [messages, setMessages] = useState<number[]>([])

  return (
    <>
      <style>
        {LOOK + FADE}
      </style>
      <Button onClick={() => setMessages([...messages, (messages.at(-1) ?? 0) + 1])}>
        Save
      </Button>
      <Toaster
        className='toaster'
        aria-label='Messages'
        duration={duration}
      >
        {messages.map(message => (
          <Toast
            key={message}
            className={`toast ${className}`}
            {...props}
            onClose={() => {
              onClose()
              // Two may leave at once
              setMessages(now => now.filter(other => other !== message))
            }}
          >
            Basil saved
            {' '}
            <ToastButton
              as={Button}
              aria-label='Close'
            >
              ×
            </ToastButton>
          </Toast>
        ))}
      </Toaster>
    </>
  )
}

const meta = {
  title: 'Components/Toaster',
  component: Toast,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    duration: {
      control: {
        type: 'range',
        min: 1000,
        max: 10000,
        step: 1000
      }
    }
  },
  args: {
    className: '',
    duration: 5000,
    onClose: fn()
  },
  render: MessagesRender,
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByText('Save'))
  }
} satisfies Meta<typeof Toast>

export default meta

type Story = StoryObj<typeof meta>

/** It goes by itself, but not from under a mouse or from focus in it. A finger flicks it aside */
export const Default: Story = {}

/** It comes and goes by the transitions of the application */
export const Fade: Story = {
  args: {
    className: 'fade'
  }
}

/** A mouse or focus in one holds them all. Closed by the keyboard, one gives focus to the next */
export const Several: Story = {
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByText('Save'))
    await userEvent.click(canvas.getByText('Save'))
    await userEvent.click(canvas.getByText('Save'))
  }
}

/** Something to press takes time: it stays until a person sends it away, whatever the time of the others */
export const WithAction: Story = {
  render: function Render({
    duration,
    onClose
  }) {
    const [deleted, setDeleted] = useState(false)

    return (
      <>
        <style>
          {LOOK}
        </style>
        <Button onClick={() => setDeleted(true)}>Delete</Button>
        <Toaster
          className='toaster'
          aria-label='Messages'
          duration={duration}
        >
          {deleted && (
            <Toast
              className='toast'
              duration={Infinity}
              onClose={() => {
                onClose()
                setDeleted(false)
              }}
            >
              Basil deleted
              {' '}
              <ToastButton as={Button}>Undo</ToastButton>
              {' '}
              <ToastButton
                as={Button}
                aria-label='Close'
              >
                ×
              </ToastButton>
            </Toast>
          )}
        </Toaster>
      </>
    )
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByText('Delete'))
  }
}

/** The page is out of reach under a dialog, and its toasts too: the dialog has a place of its own for them */
export const InDialog: Story = {
  render: props => (
    <Dialog
      open
      aria-labelledby='plant-title'
    >
      <h2 id='plant-title'>Basil</h2>
      <MessagesRender {...props}/>
    </Dialog>
  )
}
