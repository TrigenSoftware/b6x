import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { signal } from 'nanoviews/store'
import {
  component$,
  fragment,
  h2,
  style,
  for_,
  if_
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type ToastProps,
  Toast,
  ToastButton,
  Toaster
} from './Toaster.ts'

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
const MessagesRender = component$(({
  class: className,
  duration,
  onClose,
  ...props
}: ToastProps) => {
  const $messages = signal<number[]>([])

  return (
    fragment(
      style()(LOOK + FADE),
      Button({
        onClick() {
          $messages([...$messages(), ($messages().at(-1) ?? 0) + 1])
        }
      })(
        'Save'
      ),
      Toaster({
        class: 'toaster',
        'aria-label': 'Messages',
        duration
      })(
        for_($messages, message => message)(
          (_$message, _$index, message) => (
            Toast({
              class: ['toast', className],
              ...props,
              onClose() {
                onClose()
                $messages($messages().filter(other => other !== message))
              }
            })(
              'Basil saved ',
              ToastButton({
                as: Button,
                'aria-label': 'Close'
              })(
                '×'
              )
            )
          )
        )
      )
    )
  )
})
const meta: Meta<{
  class: string
  duration: number
  onClose(): void
}> = {
  title: 'Components/Toaster',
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
    class: '',
    duration: 5000,
    onClose: fn()
  },
  render: props => MessagesRender(props),
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByText('Save'))
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** It goes by itself, but not from under a mouse or from focus in it. A finger flicks it aside */
export const Default: Story = {}

/** It comes and goes by the transitions of the application */
export const Fade: Story = {
  args: {
    class: 'fade'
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
  render: ({
    duration,
    onClose
  }) => {
    const $deleted = signal(false)

    return (
      fragment(
        style()(LOOK),
        Button({
          onClick() {
            $deleted(true)
          }
        })(
          'Delete'
        ),
        Toaster({
          class: 'toaster',
          'aria-label': 'Messages',
          duration
        })(
          if_($deleted)(
            () => (
              Toast({
                class: 'toast',
                duration: Infinity,
                onClose() {
                  onClose()
                  $deleted(false)
                }
              })(
                'Basil deleted ',
                ToastButton({
                  as: Button
                })(
                  'Undo'
                ),
                ' ',
                ToastButton({
                  as: Button,
                  'aria-label': 'Close'
                })(
                  '×'
                )
              )
            )
          )
        )
      )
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
    Dialog({
      open: true,
      'aria-labelledby': 'plant-title'
    })(
      h2({
        id: 'plant-title'
      })(
        'Basil'
      ),
      MessagesRender(props)
    )
  )
}
