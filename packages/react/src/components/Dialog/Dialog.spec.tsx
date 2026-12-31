import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import {
  page,
  userEvent
} from 'vitest/browser'
import {
  type SyntheticEvent,
  StrictMode,
  useLayoutEffect,
  useState
} from 'react'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor
} from '@testing-library/react'
import { pull } from '@b6x/test/touch'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import {
  type DialogCloseButtonProps,
  type DialogHeaderProps,
  type DialogProps,
  Dialog,
  DialogCloseButton,
  DialogHandle,
  DialogHeader
} from './Dialog.tsx'

const TRANSITION = `
  .fading {
    transition: opacity 100ms;
  }

  .fading[data-hiding] {
    opacity: 0;
  }
`

// A dialog and the button that opens it, in the hands of an owner that closes it as it is told
function Owner({
  onClose,
  ...props
}: Omit<DialogProps, 'open'>) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Dialog
        aria-label='Plant'
        {...props}
        open={open}
        onClose={(event) => {
          onClose?.(event)
          setOpen(false)
        }}
      />
    </>
  )
}

// The event of a close comes later than the close
function closed(dialog: HTMLElement) {
  return new Promise((resolve) => {
    dialog.addEventListener('close', resolve, {
      once: true
    })
  })
}

async function open() {
  await userEvent.click(screen.getByRole('button', {
    name: 'Open'
  }))

  return screen.getByRole<HTMLDialogElement>('dialog')
}

// A press on the backdrop, at the corner of the window, after one that went down on `from`
function pressBackdrop(dialog: HTMLElement, from = dialog, detail = 1) {
  fireEvent.mouseDown(from, {
    clientX: from === dialog ? 1 : 640,
    clientY: from === dialog ? 1 : 360,
    detail
  })
  fireEvent.click(dialog, {
    clientX: 1,
    clientY: 1,
    detail
  })
}

describe('react', () => {
  describe('components', () => {
    describe('Dialog', () => {
      it('should be a modal with its contents while it is open', () => {
        const { rerender } = render(
          <Dialog
            aria-label='Plant'
            open={false}
          >
            Basil
          </Dialog>
        )

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(screen.queryByText('Basil')).not.toBeInTheDocument()

        rerender(
          <Dialog
            aria-label='Plant'
            open
          >
            Basil
          </Dialog>
        )

        const dialog = screen.getByRole('dialog', {
          name: 'Plant'
        })

        expect(dialog.matches(':modal')).toBe(true)
        expect(dialog).toHaveTextContent('Basil')

        rerender(
          <Dialog
            aria-label='Plant'
            open={false}
          >
            Basil
          </Dialog>
        )

        expect(dialog).not.toHaveAttribute('open')
        expect(dialog).toBeEmptyDOMElement()
      })

      it('should focus the first control and give focus back to the opener', async () => {
        render(
          <Owner>
            <p>Basil</p>
            <button>Water</button>
            <button>Prune</button>
          </Owner>
        )

        await open()

        expect(screen.getByText('Water')).toHaveFocus()

        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Open')).toHaveFocus()
      })

      it('should focus the control with autoFocus', async () => {
        render(
          <Owner>
            <button>Water</button>
            {/* oxlint-disable-next-line jsx-a11y/no-autofocus -- what is under test */}
            <input autoFocus/>
          </Owner>
        )

        await open()

        expect(screen.getByRole('textbox')).toHaveFocus()
      })

      it('should take focus itself with autoFocus of its own', async () => {
        render(
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- what is under test
          <Owner autoFocus>
            <button>Water</button>
          </Owner>
        )

        expect(await open()).toHaveFocus()
      })

      it('should focus the checked radio of a group', async () => {
        render(
          <Owner>
            <input
              type='radio'
              name='kind'
            />
            <input
              type='radio'
              name='kind'
              defaultChecked
            />
          </Owner>
        )

        await open()

        expect(screen.getByRole('radio', {
          checked: true
        })).toHaveFocus()
      })

      it('should wait with focus for what it starts with when that is busy', async () => {
        const tree = (busy: boolean) => (
          <Owner>
            {busy
              ? <p aria-busy>Loading</p>
              : <button>Water</button>}
            <button>Prune</button>
          </Owner>
        )
        const { rerender } = render(tree(true))

        expect(await open()).toHaveFocus()

        rerender(tree(false))

        await waitFor(() => expect(screen.getByText('Water')).toHaveFocus())
      })

      it('should tell its owner that it is asked to close and that it has closed', async () => {
        const log: string[] = []

        render(
          <Owner
            onCancel={() => log.push('cancel')}
            onClose={({ currentTarget }) => log.push(`close, open: ${currentTarget.open}`)}
          />
        )

        const dialog = await open()

        await userEvent.keyboard('{Escape}')

        expect(dialog.open).toBe(false)
        expect(log).toEqual(['cancel', 'close, open: false'])
      })

      it('should stay when its owner prevents the cancel', async () => {
        render(
          <Owner onCancel={event => event.preventDefault()}/>
        )

        const dialog = await open()

        await userEvent.keyboard('{Escape}')

        expect(dialog.open).toBe(true)
      })

      it('should stay however many times in a row its owner prevents the cancel', async () => {
        const onCancel = vi.fn((event: SyntheticEvent) => event.preventDefault())
        const onClose = vi.fn()

        render(
          <Dialog
            aria-label='Plant'
            open
            onCancel={onCancel}
            onClose={onClose}
          >
            <button>Water</button>
            <input/>
          </Dialog>
        )
        await userEvent.click(screen.getByRole('textbox'))
        // Some of them Chrome lets nobody prevent
        await userEvent.keyboard('{Escape}'.repeat(10))

        expect(onCancel).toHaveBeenCalledTimes(10)
        expect(onClose).not.toHaveBeenCalled()
        expect(screen.getByRole('textbox')).toHaveFocus()
      })

      it('should come back with what was typed when its owner keeps it open', async () => {
        const onClose = vi.fn()

        render(
          <Dialog
            aria-label='Plant'
            open
            onClose={onClose}
          >
            <input/>
          </Dialog>
        )

        const dialog = screen.getByRole<HTMLDialogElement>('dialog')

        await userEvent.fill(screen.getByRole('textbox'), 'Basil')
        act(() => dialog.close())

        await waitFor(() => expect(onClose).toHaveBeenCalledOnce())

        expect(dialog.matches(':modal')).toBe(true)
        expect(screen.getByRole('textbox')).toHaveValue('Basil')
      })

      it('should not tell its owner of a close when it is open again', async () => {
        const onClose = vi.fn()

        render(
          <StrictMode>
            <Dialog
              aria-label='Plant'
              open
              onClose={onClose}
            />
          </StrictMode>
        )

        const dialog = screen.getByRole<HTMLDialogElement>('dialog')

        // The effects of a strict mode have closed it and opened it again, and the event comes later
        await closed(dialog)

        expect(dialog.open).toBe(true)
        expect(onClose).not.toHaveBeenCalled()
      })

      it('should refuse Escape when nothing closes it', async () => {
        const onCancel = vi.fn()

        render(
          <Owner
            closedby='none'
            onCancel={onCancel}
          />
        )

        const dialog = await open()

        await userEvent.keyboard('{Escape}{Escape}{Escape}')

        expect(dialog.open).toBe(true)
        expect(onCancel).not.toHaveBeenCalled()
      })

      it('should close by a press on the backdrop when anything closes it', async () => {
        const onCancel = vi.fn()

        render(
          <Owner
            closedby='any'
            onCancel={onCancel}
          />
        )

        const dialog = await open()

        pressBackdrop(dialog)

        expect(dialog.open).toBe(false)
        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should stay at a press on the backdrop otherwise', async () => {
        render(
          <Owner/>
        )

        const dialog = await open()

        pressBackdrop(dialog)

        expect(dialog.open).toBe(true)
      })

      it('should stay at a press on the backdrop that is prevented', async () => {
        render(
          <Owner
            closedby='any'
            onClick={event => event.preventDefault()}
          />
        )

        const dialog = await open()

        pressBackdrop(dialog)

        expect(dialog.open).toBe(true)
      })

      it('should stay at the end of a selection and at the second press of a double one', async () => {
        render(
          <Owner closedby='any'>
            <p>Basil</p>
          </Owner>
        )

        const dialog = await open()

        pressBackdrop(dialog, screen.getByText('Basil'))
        pressBackdrop(dialog, dialog, 2)

        expect(dialog.open).toBe(true)
      })

      it('should stay at a press that goes down on the backdrop and ends inside', async () => {
        render(
          <Owner closedby='any'>
            <p>Basil</p>
          </Owner>
        )

        const dialog = await open()

        fireEvent.mouseDown(dialog, {
          clientX: 1,
          clientY: 1
        })
        // The browser gives such a click to what holds both ends, the dialog itself
        fireEvent.click(dialog, {
          clientX: 640,
          clientY: 360
        })
        // One of the keyboard has no press of its own before it
        fireEvent.click(screen.getByText('Basil'))

        expect(dialog.open).toBe(true)
      })

      describe('where a breakpoint hides what it stands in', () => {
        const renderBar = (props?: Omit<DialogProps, 'open'>) => render(
          <>
            <style>
              {'@media (width < 600px) { .bar { display: none } }'}
            </style>
            <div className='bar'>
              <Owner {...props}>
                <p>Basil</p>
              </Owner>
            </div>
            <button>Page</button>
          </>
        )

        afterEach(() => page.viewport(1280, 720))

        it('should close, and leave the page in reach', async () => {
          const onClose = vi.fn()

          renderBar({
            onClose
          })

          const dialog = await open()

          await page.viewport(500, 720)
          await waitFor(() => expect(onClose).toHaveBeenCalledOnce())

          expect(dialog.open).toBe(false)

          await userEvent.click(screen.getByText('Page'))

          expect(screen.getByText('Page')).toHaveFocus()
        })

        it('should stay when its owner prevents that, and be back with its place', async () => {
          const onCancel = vi.fn((event: SyntheticEvent) => event.preventDefault())

          renderBar({
            onCancel
          })

          const dialog = await open()

          await page.viewport(500, 720)
          await waitFor(() => expect(onCancel).toHaveBeenCalledOnce())
          await page.viewport(1280, 720)

          expect(dialog.matches(':modal')).toBe(true)
          expect(dialog).toBeVisible()
        })
      })

      it('should keep its contents until it has left', async () => {
        const style = document.createElement('style')

        style.textContent = TRANSITION
        document.head.append(style)
        render(
          <Owner className='fading'>
            <p>Basil</p>
          </Owner>
        )

        const dialog = await open()

        fireEvent(dialog, new Event('cancel', {
          cancelable: true
        }))

        expect(dialog).toHaveAttribute('data-hiding')
        expect(dialog).toHaveTextContent('Basil')

        await waitFor(() => expect(dialog).toBeEmptyDOMElement())

        expect(dialog.open).toBe(false)
        expect(screen.getByText('Open')).toHaveFocus()

        style.remove()
      })

      it('should leave by its way out at a submit of a form that closes it', async () => {
        const style = document.createElement('style')
        const onSubmit = vi.fn()
        const onClose = vi.fn()

        style.textContent = TRANSITION
        document.head.append(style)
        render(
          <Owner
            className='fading'
            onSubmit={onSubmit}
            onClose={event => onClose(event.currentTarget.returnValue)}
          >
            <form method='dialog'>
              <Button
                type='submit'
                value='yes'
              >
                Yes
              </Button>
            </form>
          </Owner>
        )

        const dialog = await open()

        fireEvent.click(screen.getByText('Yes'))

        expect(onSubmit).toHaveBeenCalledOnce()
        expect(dialog.open).toBe(true)
        expect(dialog).toHaveAttribute('data-hiding')
        expect(onClose).not.toHaveBeenCalled()

        await waitFor(() => expect(onClose).toHaveBeenCalledExactlyOnceWith('yes'))

        expect(dialog.open).toBe(false)
        expect(screen.getByText('Open')).toHaveFocus()

        style.remove()
      })

      it('should stay at a submit that is prevented', async () => {
        render(
          <Owner onSubmit={event => event.preventDefault()}>
            <form method='dialog'>
              <Button type='submit'>Yes</Button>
            </form>
          </Owner>
        )

        const dialog = await open()

        fireEvent.click(screen.getByText('Yes'))

        expect(dialog.open).toBe(true)
        expect(dialog).not.toHaveAttribute('data-hiding')
      })

      it('should give focus back when it is taken out of the page open', async () => {
        const onClose = vi.fn()
        const { rerender } = render(
          <button>Open</button>
        )

        screen.getByText('Open').focus()
        rerender(
          <>
            <button>Open</button>
            <Dialog
              open
              onClose={onClose}
            >
              <button>Water</button>
            </Dialog>
          </>
        )

        expect(screen.getByText('Water')).toHaveFocus()

        const dialog = screen.getByRole('dialog')

        rerender(
          <button>Open</button>
        )

        expect(screen.getByText('Open')).toHaveFocus()

        await closed(dialog)

        expect(onClose).not.toHaveBeenCalled()
      })

      it('should not take the close of a dialog inside for its own', async () => {
        const onClose = vi.fn()
        const onInnerClose = vi.fn()

        render(
          <Dialog
            aria-label='Outer'
            open
            onClose={onClose}
          >
            <Owner onClose={onInnerClose}/>
          </Dialog>
        )
        await userEvent.click(screen.getByText('Open'))
        await userEvent.keyboard('{Escape}')

        await waitFor(() => expect(onInnerClose).toHaveBeenCalledOnce())

        expect(onClose).not.toHaveBeenCalled()
      })

      it('should hear of its own close once when a dialog inside closes with it', async () => {
        const onClose = vi.fn()
        const tree = (open: boolean) => (
          <Dialog
            aria-label='Outer'
            open={open}
            onClose={() => {
              onClose()
              rerender(tree(false))
            }}
          >
            <Dialog
              aria-label='Inner'
              open={open}
            />
          </Dialog>
        )
        const { rerender } = render(tree(true))
        const [outer, inner] = screen.getAllByRole<HTMLDialogElement>('dialog', {
          hidden: true
        })
        const bothClosed = Promise.all([closed(inner), closed(outer)])

        inner.close()
        outer.close()
        await bothClosed

        expect(onClose).toHaveBeenCalledOnce()
      })

      it('should hold against the styles of the application', async () => {
        const style = document.createElement('style')

        style.textContent = 'html { overflow: auto scroll } .custom { display: flex }'
        document.head.append(style)
        render(
          <Owner className='custom'/>
        )

        expect(document.querySelector('dialog')).not.toBeVisible()

        const dialog = await open()

        expect(getComputedStyle(dialog).display).toBe('flex')
        expect(getComputedStyle(document.documentElement).overflow).toBe('hidden')

        await userEvent.keyboard('{Escape}')

        expect(dialog).not.toBeVisible()
        expect(getComputedStyle(document.documentElement).overflow).toBe('auto scroll')

        style.remove()
      })

      it('should give its element to ref', () => {
        const ref = vi.fn()

        render(
          <Dialog
            ref={ref}
            aria-label='Plant'
            open
          />
        )

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByRole('dialog'))
      })

      describe('DialogHeader', () => {
        it('should leave focus to what stands below it', async () => {
          render(
            <Owner>
              <DialogHeader>
                <button>Close</button>
              </DialogHeader>
              <button>Water</button>
            </Owner>
          )

          await open()

          expect(screen.getByText('Water')).toHaveFocus()
        })

        it('should give its element to ref', () => {
          const ref = vi.fn()

          render(
            <Dialog
              aria-label='Plant'
              open
            >
              <DialogHeader
                ref={ref}
                className='header'
              >
                Basil
              </DialogHeader>
            </Dialog>
          )

          expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByText('Basil'))
          expect(screen.getByText('Basil')).toHaveClass('header')
        })

        it('should take only what works', () => {
          expectTypeOf<DialogHeaderProps['data-part']>().toEqualTypeOf<undefined>()
        })
      })

      describe('DialogCloseButton', () => {
        it('should ask the dialog to close as Escape does', async () => {
          const log: string[] = []

          render(
            <Owner
              onCancel={() => log.push('cancel')}
              onClose={() => log.push('close')}
            >
              <DialogCloseButton
                as={Button}
                onClick={() => log.push('click')}
              >
                Close
              </DialogCloseButton>
            </Owner>
          )

          const hidden = closed(await open())

          await userEvent.click(screen.getByText('Close'))
          await hidden

          expect(log).toEqual(['click', 'cancel', 'close'])
        })

        it('should leave the dialog open when the owner prevents the cancel', async () => {
          render(
            <Owner onCancel={event => event.preventDefault()}>
              <DialogCloseButton as={Button}>Close</DialogCloseButton>
            </Owner>
          )

          const dialog = await open()

          await userEvent.click(screen.getByText('Close'))

          expect(dialog.open).toBe(true)
        })

        it('should not ask when its handler prevents that', async () => {
          const onCancel = vi.fn()

          render(
            <Owner onCancel={onCancel}>
              <DialogCloseButton
                as={Button}
                onClick={event => event.preventDefault()}
              >
                Close
              </DialogCloseButton>
            </Owner>
          )
          await open()
          await userEvent.click(screen.getByText('Close'))

          expect(onCancel).not.toHaveBeenCalled()
        })

        it('should do nothing while nothing closes the dialog', async () => {
          const onCancel = vi.fn()

          render(
            <Owner
              closedby='none'
              onCancel={onCancel}
            >
              <DialogCloseButton as={Button}>Close</DialogCloseButton>
            </Owner>
          )

          const dialog = await open()

          await userEvent.click(screen.getByText('Close'))

          expect(dialog.open).toBe(true)
          expect(onCancel).not.toHaveBeenCalled()
        })

        it('should take the props of what it renders', () => {
          type Props = DialogCloseButtonProps<typeof Button>

          expectTypeOf<Props['busy']>().toEqualTypeOf<ButtonProps['busy']>()
          expectTypeOf<object>().not.toExtend<Pick<Props, 'as'>>()
        })
      })

      describe('DialogHandle', () => {
        it('should let a finger pull the dialog away', async () => {
          const log: string[] = []

          render(
            <Owner
              onCancel={() => log.push('cancel')}
              onClose={() => log.push('close')}
            >
              <DialogHandle/>
              <p>Basil</p>
            </Owner>
          )

          const dialog = await open()
          const hidden = closed(dialog)

          pull(screen.getByText('Basil'), 90)
          await hidden

          expect(dialog).not.toBeVisible()
          expect(log).toEqual(['cancel', 'close'])
        })

        it('should leave the dialog in its place when the owner prevents the cancel', async () => {
          render(
            <Owner onCancel={event => event.preventDefault()}>
              <DialogHandle/>
              <p>Basil</p>
            </Owner>
          )

          const dialog = await open()

          pull(screen.getByText('Basil'), 90)

          expect(dialog.open).toBe(true)
          expect(dialog.style.translate).toBe('')
        })

        it('should hear a finger before the dialog is drawn', () => {
          const onCancel = vi.fn((event: SyntheticEvent) => event.preventDefault())
          const Contents = () => {
            // After the layout effects of the handle, and before the other ones
            useLayoutEffect(() => pull(screen.getByRole('dialog'), 90), [])

            return <DialogHandle/>
          }

          render(
            <Dialog
              aria-label='Plant'
              open
              onCancel={onCancel}
            >
              <Contents/>
            </Dialog>
          )

          expect(onCancel).toHaveBeenCalledOnce()
        })

        it('should give its element to ref', () => {
          const ref = vi.fn()

          render(
            <Dialog
              aria-label='Plant'
              open
            >
              <DialogHandle
                ref={ref}
                className='handle'
              >
                Basil
              </DialogHandle>
            </Dialog>
          )

          expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByText('Basil'))
          expect(screen.getByText('Basil')).toHaveClass('handle')
        })
      })
    })
  })
})
