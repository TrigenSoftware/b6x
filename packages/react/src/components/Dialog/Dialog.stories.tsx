import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  type SubmitEvent,
  useEffect,
  useRef,
  useState
} from 'react'
import { flushSync } from 'react-dom'
import { fn } from 'storybook/test'
import { startFocus } from '../../index.ts'
import { Button } from '../Button/index.ts'
import { Radio } from '../Radio/index.ts'
import { TextInput } from '../TextInput/index.ts'
import {
  type DialogProps,
  Dialog,
  DialogCloseButton,
  DialogHandle,
  DialogHeader
} from './Dialog.tsx'

const SHELVES = Array.from({
  length: 40
}, (_, index) => `Shelf ${index + 1}`)
// The motion is the application's: the first styles of its way in, and `data-hiding` for its way out
const FADE = `
  .fade,
  .fade::backdrop {
    transition: 200ms ease-out;
    transition-property: opacity, translate;
  }

  .fade[data-hiding],
  .fade[data-hiding]::backdrop {
    opacity: 0;
  }

  .fade[data-hiding] {
    translate: 0 16px;
  }

  @starting-style {
    .fade[open],
    .fade[open]::backdrop {
      opacity: 0;
    }

    .fade[open] {
      translate: 0 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fade,
    .fade::backdrop {
      transition: none;
    }
  }
`
const SHEET = `
  .sheet {
    box-sizing: border-box;
    margin-block-end: 0;
    border-width: 1px 0 0;
    inline-size: 100%;
    max-inline-size: none;
  }

  .sheet,
  .sheet::backdrop {
    transition: 300ms ease-out;
    transition-property: opacity, translate;
  }

  .sheet[data-hiding] {
    translate: 0 100%;
  }

  .sheet[data-hiding]::backdrop {
    opacity: 0;
  }

  @starting-style {
    .sheet[open] {
      translate: 0 100%;
    }

    .sheet[open]::backdrop {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sheet,
    .sheet::backdrop {
      transition: none;
    }
  }
`
const HEADER = `
  .header {
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
  }
`
const HANDLE = `
  .handle {
    margin-inline: auto;
    border-radius: 2px;
    inline-size: 40px;
    block-size: 4px;
    background: gray;
  }

  @media (width >= 600px) {
    .handle {
      display: none;
    }
  }
`

function DialogRender({
  open: initialOpen,
  onClose,
  ...props
}: DialogProps) {
  const [open, setOpen] = useState(initialOpen)
  const onSubmitCallback = (event: SubmitEvent) => {
    event.preventDefault()
    setOpen(false)
  }

  return (
    <>
      <style>
        {FADE + SHEET}
      </style>
      <Button
        aria-haspopup='dialog'
        onClick={() => setOpen(true)}
      >
        Add a plant
      </Button>
      <Dialog
        {...props}
        open={open}
        onClose={(event) => {
          onClose?.(event)
          setOpen(false)
        }}
        aria-labelledby='dialog-title'
      >
        <h2 id='dialog-title'>Add a plant</h2>
        <form onSubmit={onSubmitCallback}>
          <p>
            <label htmlFor='dialog-name'>Name</label>
            {' '}
            <TextInput id='dialog-name'/>
          </p>
          <DialogCloseButton as={Button}>Cancel</DialogCloseButton>
          {' '}
          <Button type='submit'>Add</Button>
        </form>
      </Dialog>
    </>
  )
}

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    closedby: {
      control: 'inline-radio',
      options: ['any', 'closerequest', 'none']
    }
  },
  args: {
    open: true,
    closedby: 'closerequest',
    onCancel: fn(),
    onClose: fn()
  },
  render: DialogRender
} satisfies Meta<typeof Dialog>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** It fades in and out, its backdrop too: on its way out it is still open, in every browser */
export const Fade: Story = {
  args: {
    className: 'fade',
    closedby: 'any'
  }
}

/** The same dialog along the bottom edge: it slides back the way it came */
export const Sheet: Story = {
  args: {
    className: 'sheet',
    closedby: 'any'
  }
}

/** Close stands over the contents, and focus starts on the field below it */
export const WithHeader: Story = {
  render: function Render({
    open: initialOpen,
    onClose,
    ...props
  }) {
    const [open, setOpen] = useState(initialOpen)

    return (
      <>
        <style>
          {HEADER}
        </style>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Add a note
        </Button>
        <Dialog
          {...props}
          open={open}
          onClose={(event) => {
            onClose?.(event)
            setOpen(false)
          }}
          aria-labelledby='note-title'
        >
          <DialogHeader className='header'>
            <h2 id='note-title'>Add a note</h2>
            <DialogCloseButton
              as={Button}
              aria-label='Close'
            >
              ×
            </DialogCloseButton>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setOpen(false)
            }}
          >
            <TextInput aria-label='Note'/>
            {' '}
            <Button type='submit'>Add</Button>
          </form>
        </Dialog>
      </>
    )
  }
}

/** A finger pulls it away, by its text too. On a wide screen the handle is hidden, and there is no pull */
export const WithHandle: Story = {
  args: {
    className: 'sheet',
    closedby: 'any'
  },
  globals: {
    viewport: {
      value: 'mobile1',
      isRotated: false
    }
  },
  render: function Render({
    open: initialOpen,
    onClose,
    ...props
  }) {
    const [open, setOpen] = useState(initialOpen)

    return (
      <>
        <style>
          {SHEET + HANDLE}
        </style>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Basil
        </Button>
        <Dialog
          {...props}
          open={open}
          onClose={(event) => {
            onClose?.(event)
            setOpen(false)
          }}
          aria-labelledby='care-title'
        >
          <DialogHandle className='handle'/>
          <h2 id='care-title'>Basil</h2>
          <p>Likes light and warmth. Water it every other day, and pinch the tops off to make it bushy.</p>
          <DialogCloseButton as={Button}>Close</DialogCloseButton>
        </Dialog>
      </>
    )
  }
}

/** A question that waits for an answer: focus starts on the first action, which destroys nothing */
export const Alert: Story = {
  render: function Render({ onClose }) {
    const [open, setOpen] = useState(true)

    return (
      <>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Delete
        </Button>
        <Dialog
          role='alertdialog'
          open={open}
          onClose={(event) => {
            onClose?.(event)
            setOpen(false)
          }}
          aria-labelledby='alert-title'
          aria-describedby='alert-text'
        >
          <h2 id='alert-title'>Delete basil?</h2>
          <p id='alert-text'>Its notes and photos go with it.</p>
          <DialogCloseButton as={Button}>Cancel</DialogCloseButton>
          {' '}
          <Button onClick={() => setOpen(false)}>Delete</Button>
        </Dialog>
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['closedby', 'open']
    }
  }
}

/** A save in flight, which cannot be called back: Escape and the backdrop do nothing */
export const Busy: Story = {
  args: {
    closedby: 'none'
  },
  render: ({
    open,
    closedby
  }) => (
    <Dialog
      open={open}
      closedby={closedby}
      aria-labelledby='busy-title'
    >
      <h2 id='busy-title'>Add a plant</h2>
      <Button busy>Adding…</Button>
    </Dialog>
  )
}

/** What it starts with is on its way: focus waits for it on the dialog, then goes to the checked radio */
export const Loading: Story = {
  render: function Render({ onClose }) {
    const [open, setOpen] = useState(true)
    const [loaded, setLoaded] = useState(false)

    // The answer of a request made as it opens
    useEffect(() => {
      const timer = open ? setTimeout(() => setLoaded(true), 1000) : undefined

      return () => clearTimeout(timer)
    }, [open])

    return (
      <>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Move
        </Button>
        <Dialog
          open={open}
          onClose={(event) => {
            onClose?.(event)
            setOpen(false)
            setLoaded(false)
          }}
          aria-labelledby='move-title'
        >
          <h2 id='move-title'>Move basil</h2>
          {loaded
            ? (
              <fieldset>
                <legend>Room</legend>
                {['Kitchen', 'Balcony'].map(room => (
                  <label key={room}>
                    <Radio
                      name='room'
                      value={room}
                      defaultChecked={room === 'Balcony'}
                    />
                    {room}
                  </label>
                ))}
              </fieldset>
            )
            : <p aria-busy>Loading the rooms…</p>}
          <p>
            <label htmlFor='move-note'>Note</label>
            {' '}
            <TextInput id='move-note'/>
          </p>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </Dialog>
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['closedby', 'open']
    }
  }
}

/** A long list to choose from: it opens at the shelf that is chosen, under a finger too */
export const ManyItems: Story = {
  render: function Render({ onClose }) {
    const [open, setOpen] = useState(true)
    const [shelf, setShelf] = useState('Shelf 35')

    return (
      <>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          {shelf}
        </Button>
        <Dialog
          open={open}
          onClose={(event) => {
            onClose?.(event)
            setOpen(false)
          }}
          aria-labelledby='shelf-title'
        >
          <h2 id='shelf-title'>Where basil stands</h2>
          {SHELVES.map(name => (
            <div key={name}>
              <label>
                <Radio
                  name='shelf'
                  checked={name === shelf}
                  onChange={() => setShelf(name)}
                />
                {' '}
                {name}
              </label>
            </div>
          ))}
          <DialogCloseButton as={Button}>Done</DialogCloseButton>
        </Dialog>
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['closedby', 'open']
    }
  }
}

/** Next and Back go with their own press: focus starts anew, on the first control of the step that has come */
export const Steps: Story = {
  render: function Render({ onClose }) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const [open, setOpen] = useState(true)
    const [step, setStep] = useState<'name' | 'room'>('name')
    const [name, setName] = useState('')
    const showStep = (next: typeof step) => {
      // In the page before focus starts there
      flushSync(() => setStep(next))
      startFocus(dialogRef.current!)
    }

    return (
      <>
        <style>
          {HEADER}
        </style>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Add a plant
        </Button>
        <Dialog
          ref={dialogRef}
          open={open}
          onClose={(event) => {
            onClose?.(event)
            setOpen(false)
            setStep('name')
            setName('')
          }}
          aria-labelledby='steps-title'
        >
          <DialogHeader className='header'>
            <h2 id='steps-title'>Add a plant</h2>
            <DialogCloseButton
              as={Button}
              aria-label='Close'
            >
              ×
            </DialogCloseButton>
          </DialogHeader>
          {step === 'name'
            ? (
              <form
                key='name'
                onSubmit={(event) => {
                  event.preventDefault()
                  showStep('room')
                }}
              >
                <p>
                  <label htmlFor='steps-name'>Name</label>
                  {' '}
                  <TextInput
                    id='steps-name'
                    value={name}
                    onChange={event => setName(event.target.value)}
                  />
                </p>
                <Button type='submit'>Next</Button>
              </form>
            )
            : (
              <form
                key='room'
                onSubmit={(event) => {
                  event.preventDefault()
                  setOpen(false)
                }}
              >
                <fieldset>
                  <legend>Room</legend>
                  {['Kitchen', 'Balcony'].map(room => (
                    <label key={room}>
                      <Radio
                        name='steps-room'
                        value={room}
                        defaultChecked={room === 'Balcony'}
                      />
                      {room}
                    </label>
                  ))}
                </fieldset>
                <Button onClick={() => showStep('name')}>Back</Button>
                {' '}
                <Button type='submit'>Add</Button>
              </form>
            )}
        </Dialog>
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['closedby', 'open']
    }
  }
}

/** Both close at once, and focus goes back to the page, past the button that went with the first */
export const Nested: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true)
    const [asked, setAsked] = useState(false)

    return (
      <>
        <style>
          {FADE}
        </style>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Edit
        </Button>
        <Dialog
          className='fade'
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby='edit-title'
        >
          <h2 id='edit-title'>Edit basil</h2>
          <Button
            aria-haspopup='dialog'
            onClick={() => setAsked(true)}
          >
            Delete
          </Button>
        </Dialog>
        <Dialog
          className='fade'
          role='alertdialog'
          open={asked}
          onClose={() => setAsked(false)}
          aria-labelledby='delete-title'
        >
          <h2 id='delete-title'>Delete basil?</h2>
          <DialogCloseButton as={Button}>Cancel</DialogCloseButton>
          {' '}
          <Button
            onClick={() => {
              setAsked(false)
              setOpen(false)
            }}
          >
            Delete
          </Button>
        </Dialog>
      </>
    )
  },
  parameters: {
    controls: {
      exclude: ['closedby', 'open']
    }
  }
}
