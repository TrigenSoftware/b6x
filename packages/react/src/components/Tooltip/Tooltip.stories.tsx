import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  useRef,
  useState
} from 'react'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton
} from '../Dialog/index.ts'
import {
  type TooltipProps,
  Tooltip
} from './Tooltip.tsx'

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

function MoreRender(props: Omit<TooltipProps, 'anchor'>) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <style>
        {FADE + TOP}
      </style>
      <Button
        ref={buttonRef}
        aria-label='More actions'
      >
        …
      </Button>
      <Tooltip
        {...props}
        anchor={buttonRef}
      >
        More actions
      </Tooltip>
    </>
  )
}

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['anchor']
    }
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
    delay: 300,
    // Each story has its own
    anchor: {
      current: null
    }
  },
  render: MoreRender,
  play: async ({ userEvent }) => {
    // It hears its control from the first effect on, and a person comes after that
    await new Promise(resolve => setTimeout(resolve, 100))
    await userEvent.tab()
  }
} satisfies Meta<typeof Tooltip>

export default meta

type Story = StoryObj<typeof meta>

/** The name of a button that has an icon alone, as the keyboard moves focus to it, or a mouse rests on it */
export const Default: Story = {}

/** It fades in and out: on its way out it is still over the page, in every browser */
export const Fade: Story = {
  args: {
    className: 'fade'
  }
}

/** Over its control, by the `position-area` of the application */
export const Top: Story = {
  args: {
    className: 'top'
  }
}

/** No room under its control nor in the middle of it: it turns over, and stays in the window */
export const InCorner: Story = {
  decorators: [
    Story => (
      <div
        style={{
          position: 'fixed',
          insetBlockEnd: 8,
          insetInlineEnd: 8
        }}
      >
        <Story/>
      </div>
    )
  ]
}

/** As a mouse goes from one control to the next, that one's comes at once */
export const InRow: Story = {
  render: function Render(props) {
    const boldRef = useRef<HTMLButtonElement>(null)
    const italicRef = useRef<HTMLButtonElement>(null)

    return (
      <>
        <Button
          ref={boldRef}
          aria-label='Bold'
        >
          <b>B</b>
        </Button>
        <Tooltip
          {...props}
          anchor={boldRef}
        >
          Bold
        </Tooltip>
        {' '}
        <Button
          ref={italicRef}
          aria-label='Italic'
        >
          <i>I</i>
        </Button>
        <Tooltip
          {...props}
          anchor={italicRef}
        >
          Italic
        </Tooltip>
      </>
    )
  }
}

/** Escape hides it alone, and the next one closes the dialog */
export const InDialog: Story = {
  render: function Render(props) {
    const [open, setOpen] = useState(true)

    return (
      <>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Basil
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby='basil-title'
        >
          <h2 id='basil-title'>Basil</h2>
          <DialogCloseButton as={Button}>Close</DialogCloseButton>
          {' '}
          <MoreRender {...props}/>
        </Dialog>
      </>
    )
  }
}
