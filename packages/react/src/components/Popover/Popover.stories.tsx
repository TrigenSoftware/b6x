import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  useRef,
  useState
} from 'react'
import { fn } from 'storybook/test'
import { startFocus } from '../../index.ts'
import { Button } from '../Button/index.ts'
import { Checkbox } from '../Checkbox/index.ts'
import {
  Dialog,
  DialogCloseButton
} from '../Dialog/index.ts'
import { Radio } from '../Radio/index.ts'
import { TextInput } from '../TextInput/index.ts'
import {
  type PopoverProps,
  Popover
} from './Popover.tsx'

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
const ROOMS = [
  'Attic',
  'Balcony',
  'Bathroom',
  'Bedroom',
  'Cellar',
  'Dining room',
  'Greenhouse',
  'Hall',
  'Kitchen',
  'Living room',
  'Nursery',
  'Office',
  'Porch',
  'Study',
  'Terrace',
  'Winter garden'
]

function PopoverRender({
  open: initialOpen,
  onCancel,
  ...props
}: PopoverProps) {
  const [open, setOpen] = useState(initialOpen)
  const buttonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <style>
        {FADE + TOP}
      </style>
      <Button
        ref={buttonRef}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls='filter'
      >
        Filter
      </Button>
      <Popover
        {...props}
        id='filter'
        open={open}
        anchor={buttonRef}
        onCancel={(event) => {
          onCancel?.(event)
          setOpen(false)
        }}
        role='group'
        aria-label='Filter'
      >
        <div>
          <label>
            <Checkbox defaultChecked/>
            {' '}
            Herbs
          </label>
        </div>
        <div>
          <label>
            <Checkbox/>
            {' '}
            Succulents
          </label>
        </div>
      </Popover>
    </>
  )
}

const meta = {
  title: 'Components/Popover',
  component: Popover,
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['anchor']
    }
  },
  args: {
    open: true,
    // Each story has its own
    anchor: {
      current: null
    },
    onOpen: fn(),
    onCancel: fn(),
    onClose: fn()
  },
  render: PopoverRender
} satisfies Meta<typeof Popover>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** It fades in and out: on its way out it is still over the page, in every browser */
export const Fade: Story = {
  args: {
    className: 'fade'
  }
}

/** Over its anchor, by the `position-area` of the application */
export const Top: Story = {
  args: {
    className: 'top'
  }
}

/** No room under its anchor nor to the end of it: it turns over, and from the other edge */
export const InCorner: Story = {
  decorators: [
    Story => (
      <div
        style={{
          position: 'fixed',
          insetBlockEnd: 16,
          insetInlineEnd: 16
        }}
      >
        <Story/>
      </div>
    )
  ]
}

/** Escape closes it alone, and the next one the dialog: no part of it is cut by the dialog */
export const InDialog: Story = {
  render: function Render(props) {
    const [open, setOpen] = useState(true)

    return (
      <>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Choose plants
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby='plants-title'
        >
          <h2 id='plants-title'>Choose plants</h2>
          <PopoverRender {...props}/>
        </Dialog>
      </>
    )
  }
}

/**
 * A dialog to choose in: focus starts on the search, and under a finger on the popover itself, with the on-screen
 * keyboard down. The room that is chosen is in view
 */
export const WithSearch: Story = {
  render: function Render({
    open: initialOpen,
    onOpen,
    onCancel,
    ...props
  }) {
    const [open, setOpen] = useState(initialOpen)
    const [search, setSearch] = useState('')
    const [room, setRoom] = useState('Winter garden')
    const buttonRef = useRef<HTMLButtonElement>(null)

    return (
      <>
        <Button
          ref={buttonRef}
          onClick={() => setOpen(!open)}
          aria-haspopup='dialog'
          aria-expanded={open}
          aria-controls='rooms'
        >
          {room}
        </Button>
        <Popover
          {...props}
          id='rooms'
          open={open}
          anchor={buttonRef}
          onOpen={(popover) => {
            onOpen?.(popover)
            startFocus(popover)
            popover.querySelector('label:has(:checked)')?.scrollIntoView({
              block: 'nearest'
            })
          }}
          onCancel={(event) => {
            onCancel?.(event)
            setOpen(false)
          }}
          role='dialog'
          aria-label='Room'
        >
          <TextInput
            type='search'
            value={search}
            onChange={event => setSearch(event.target.value)}
            aria-label='Find a room'
          />
          <div
            style={{
              maxBlockSize: 160,
              overflow: 'auto'
            }}
          >
            {ROOMS.filter(name => name.toLowerCase().includes(search.toLowerCase())).map(name => (
              <div key={name}>
                <label>
                  <Radio
                    name='room'
                    checked={name === room}
                    onChange={() => setRoom(name)}
                  />
                  {' '}
                  {name}
                </label>
              </div>
            ))}
          </div>
        </Popover>
      </>
    )
  }
}

/** It goes under the dialog that it opens, and after that focus is back on its button */
export const WithDialog: Story = {
  render: function Render({
    open: initialOpen,
    onCancel,
    ...props
  }) {
    const [open, setOpen] = useState(initialOpen)
    const [asked, setAsked] = useState(false)
    const buttonRef = useRef<HTMLButtonElement>(null)

    return (
      <>
        <Button
          ref={buttonRef}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls='actions'
        >
          Basil
        </Button>
        <Popover
          {...props}
          id='actions'
          open={open}
          anchor={buttonRef}
          onCancel={(event) => {
            onCancel?.(event)
            setOpen(false)
          }}
          role='group'
          aria-label='Basil'
        >
          <Button
            aria-haspopup='dialog'
            onClick={() => setAsked(true)}
          >
            Delete
          </Button>
        </Popover>
        <Dialog
          role='alertdialog'
          open={asked}
          onClose={() => setAsked(false)}
          aria-labelledby='delete-title'
        >
          <h2 id='delete-title'>Delete basil?</h2>
          <DialogCloseButton as={Button}>Cancel</DialogCloseButton>
          {' '}
          <Button onClick={() => setAsked(false)}>Delete</Button>
        </Dialog>
      </>
    )
  }
}
