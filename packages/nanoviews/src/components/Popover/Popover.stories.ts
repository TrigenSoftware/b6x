import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  $get,
  signal
} from 'nanoviews/store'
import {
  component$,
  div,
  fragment,
  h2,
  label,
  style
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { Checkbox } from '../Checkbox/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type PopoverProps,
  Popover
} from './Popover.ts'

// The motion is the application's: an animation for its way in, and `data-hiding` for its way out.
// A transition in place of the animation plays twice in Safari 27
const FADE = `
  .fade {
    animation: fade-in 200ms ease-out;
  }

  .fade[data-hiding] {
    opacity: 0;
    translate: 0 -8px;
    transition: 200ms ease-out;
    transition-property: opacity, translate;
  }

  @keyframes fade-in {
    from {
      opacity: 0;
      translate: 0 -8px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fade,
    .fade[data-hiding] {
      animation: none;
      transition: none;
    }
  }
`
// Where it stands is the application's too: over its anchor, in the middle of it, with a gap that a
// browser without anchor positioning can take
const TOP = `
  .top {
    inset-block: 8px;
    position-area: block-start;
  }
`
const PopoverRender = component$(({
  open,
  onCancel,
  ...props
}: Omit<PopoverProps, 'anchor'>) => {
  const $open = signal($get(open))
  const $button = signal<HTMLButtonElement | null>(null)

  return (
    fragment(
      style()(FADE + TOP),
      Button({
        ref: $button,
        onClick() {
          $open(!$open())
        },
        'aria-expanded': $open,
        'aria-controls': 'filter'
      })(
        'Filter'
      ),
      Popover({
        ...props,
        id: 'filter',
        open: $open,
        anchor: $button,
        onCancel(event) {
          onCancel?.(event)
          $open(false)
        },
        role: 'group',
        'aria-label': 'Filter'
      })(
        div()(
          label()(
            Checkbox({
              defaultChecked: true
            }),
            ' ',
            'Herbs'
          )
        ),
        div()(
          label()(
            Checkbox(),
            ' ',
            'Succulents'
          )
        )
      )
    )
  )
})
const meta: Meta<{
  class?: string
  open: boolean
  onCancel(event: Event): void
  onClose(event: ToggleEvent): void
}> = {
  title: 'Components/Popover',
  parameters: {
    layout: 'centered'
  },
  args: {
    open: true,
    onCancel: fn(),
    onClose: fn()
  },
  render: props => PopoverRender(props)
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** It fades in and out: on its way out it is still over the page, in every browser */
export const Fade: Story = {
  args: {
    class: 'fade'
  }
}

/** Over its anchor, by the `position-area` of the application */
export const Top: Story = {
  args: {
    class: 'top'
  }
}

/** No room under its anchor nor to the end of it: it turns over, and from the other edge */
export const InCorner: Story = {
  decorators: [
    story => (
      div({
        style: {
          position: 'fixed',
          insetBlockEnd: '16px',
          insetInlineEnd: '16px'
        }
      })(
        story()
      )
    )
  ]
}

/** Escape closes it alone, and the next one the dialog: no part of it is cut by the dialog */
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
          'Choose plants'
        ),
        Dialog({
          open: $open,
          onClose() {
            $open(false)
          },
          'aria-labelledby': 'plants-title'
        })(
          h2({
            id: 'plants-title'
          })(
            'Choose plants'
          ),
          PopoverRender(props)
        )
      )
    )
  }
}

/** It goes under the dialog that it opens, and after that focus is back on its button */
export const WithDialog: Story = {
  render: ({
    open,
    onCancel,
    ...props
  }) => {
    const $open = signal($get(open))
    const $asked = signal(false)
    const $button = signal<HTMLButtonElement | null>(null)

    return (
      fragment(
        Button({
          ref: $button,
          onClick() {
            $open(!$open())
          },
          'aria-expanded': $open,
          'aria-controls': 'actions'
        })(
          'Basil'
        ),
        Popover({
          ...props,
          id: 'actions',
          open: $open,
          anchor: $button,
          onCancel(event) {
            onCancel(event)
            $open(false)
          },
          role: 'group',
          'aria-label': 'Basil'
        })(
          Button({
            'aria-haspopup': 'dialog',
            onClick() {
              $asked(true)
            }
          })(
            'Delete'
          )
        ),
        Dialog({
          role: 'alertdialog',
          open: $asked,
          onClose() {
            $asked(false)
          },
          'aria-labelledby': 'delete-title'
        })(
          h2({
            id: 'delete-title'
          })(
            'Delete basil?'
          ),
          Button({
            onClick() {
              $asked(false)
            }
          })(
            'Cancel'
          ),
          ' ',
          Button({
            onClick() {
              $asked(false)
            }
          })(
            'Delete'
          )
        )
      )
    )
  }
}
