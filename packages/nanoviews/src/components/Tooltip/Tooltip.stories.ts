import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { signal } from 'nanoviews/store'
import {
  b,
  component$,
  div,
  fragment,
  h2,
  i,
  style
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type TooltipProps,
  Tooltip
} from './Tooltip.ts'

// The motion is the application's: an animation for its way in, and `data-hiding` for its way out.
// A transition in place of the animation plays twice in Safari 27
const FADE = `
  .fade {
    animation: fade-in 100ms ease-out;
  }

  .fade[data-hiding] {
    opacity: 0;
    transition: opacity 100ms ease-out;
  }

  @keyframes fade-in {
    from {
      opacity: 0;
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
// Where it stands is the application's too, and so is the gap: a mouse has the time to go over it
const TOP = `
  .top {
    inset: 8px;
    position-area: block-start;
  }
`
const MoreRender = component$((props: Omit<TooltipProps, 'anchor'>) => {
  const $button = signal<HTMLButtonElement | null>(null)

  return (
    fragment(
      style()(FADE + TOP),
      Button({
        ref: $button,
        'aria-label': 'More actions'
      })(
        '…'
      ),
      Tooltip({
        ...props,
        anchor: $button
      })(
        'More actions'
      )
    )
  )
})
const meta: Meta<{
  class?: string
  delay: number
}> = {
  title: 'Components/Tooltip',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    delay: {
      control: {
        type: 'range',
        min: 0,
        max: 1000,
        step: 100
      }
    }
  },
  args: {
    delay: 300
  },
  render: props => MoreRender(props),
  play: async ({ userEvent }) => {
    await userEvent.tab()
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** The name of a button that has an icon alone, as the keyboard moves focus to it, or a mouse rests on it */
export const Default: Story = {}

/** It fades in and out: on its way out it is still over the page, in every browser */
export const Fade: Story = {
  args: {
    class: 'fade'
  }
}

/** Over its control, by the `position-area` of the application */
export const Top: Story = {
  args: {
    class: 'top'
  }
}

/** No room under its control nor in the middle of it: it turns over, and stays in the window */
export const InCorner: Story = {
  decorators: [
    story => (
      div({
        style: {
          position: 'fixed',
          insetBlockEnd: '8px',
          insetInlineEnd: '8px'
        }
      })(
        story()
      )
    )
  ]
}

/** As a mouse goes from one control to the next, that one's comes at once */
export const InRow: Story = {
  render: (props) => {
    const $bold = signal<HTMLButtonElement | null>(null)
    const $italic = signal<HTMLButtonElement | null>(null)

    return (
      fragment(
        Button({
          ref: $bold,
          'aria-label': 'Bold'
        })(
          b()('B')
        ),
        Tooltip({
          ...props,
          anchor: $bold
        })(
          'Bold'
        ),
        ' ',
        Button({
          ref: $italic,
          'aria-label': 'Italic'
        })(
          i()('I')
        ),
        Tooltip({
          ...props,
          anchor: $italic
        })(
          'Italic'
        )
      )
    )
  }
}

/** Escape hides it alone, and the next one closes the dialog */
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
          'Basil'
        ),
        Dialog({
          open: $open,
          onClose() {
            $open(false)
          },
          'aria-labelledby': 'basil-title'
        })(
          h2({
            id: 'basil-title'
          })(
            'Basil'
          ),
          Button({
            onClick() {
              $open(false)
            }
          })(
            'Close'
          ),
          ' ',
          MoreRender(props)
        )
      )
    )
  }
}
