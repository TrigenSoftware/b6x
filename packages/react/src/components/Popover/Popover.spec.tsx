import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  StrictMode,
  useRef,
  useState
} from 'react'
import {
  fireEvent,
  render,
  screen,
  waitFor
} from '@testing-library/react'
import { startFocus } from '../../index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type PopoverProps,
  Popover
} from './Popover.tsx'

const TRANSITION = `
  .fading {
    transition: opacity 100ms;
  }

  .fading[data-hiding] {
    opacity: 0;
  }
`

interface OwnerProps extends Omit<PopoverProps, 'open' | 'anchor'> {
  label?: string
}

// A popover and the button that opens it, in the hands of an owner that closes it as it is asked
function Owner({
  label = 'Filter',
  onCancel,
  ...props
}: OwnerProps) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      <Popover
        data-testid={label}
        {...props}
        open={open}
        anchor={buttonRef}
        onCancel={(event) => {
          onCancel?.(event)
          setOpen(false)
        }}
      />
    </>
  )
}

function isOpen(popover: HTMLElement) {
  return popover.matches(':popover-open')
}

async function open(label = 'Filter') {
  await userEvent.click(screen.getByText(label))

  return screen.getByTestId(label)
}

describe('react', () => {
  describe('components', () => {
    describe('Popover', () => {
      it('should show its contents under its anchor while it is open', async () => {
        render(
          <Owner>Basil</Owner>
        )

        const popover = screen.getByTestId('Filter')

        expect(popover).not.toBeVisible()
        expect(popover).toBeEmptyDOMElement()

        await open()

        const anchorBox = screen.getByText('Filter').getBoundingClientRect()
        const box = popover.getBoundingClientRect()

        expect(isOpen(popover)).toBe(true)
        expect(popover).toHaveTextContent('Basil')
        expect(box.left).toBeCloseTo(anchorBox.left)
        expect(box.top).toBeCloseTo(anchorBox.bottom)

        await open()

        expect(popover).not.toBeVisible()
        expect(popover).toBeEmptyDOMElement()
      })

      it('should stand clear of its anchor when it is too wide for either side of it', async () => {
        render(
          <Owner
            style={{
              boxSizing: 'border-box',
              inlineSize: '70vi'
            }}
          >
            Basil
          </Owner>
        )

        const anchor = screen.getByText('Filter')

        anchor.style.cssText = 'position: fixed; inset: auto 45vi 0; inline-size: 10vi'

        const box = (await open()).getBoundingClientRect()

        expect(box.bottom).toBeCloseTo(anchor.getBoundingClientRect().top)
        expect(box.left).toBeGreaterThanOrEqual(0)
        expect(box.right).toBeLessThanOrEqual(window.innerWidth)
      })

      it('should open with its contents in it, before the next frame', async () => {
        render(
          <Owner>Basil</Owner>
        )
        screen.getByText('Filter').click()
        // React renders what a press changes in a microtask
        await Promise.resolve()

        expect(isOpen(screen.getByTestId('Filter'))).toBe(true)
        expect(screen.getByTestId('Filter')).toHaveTextContent('Basil')
      })

      it('should find an anchor that comes after it', () => {
        function Page() {
          const buttonRef = useRef<HTMLButtonElement>(null)

          return (
            <>
              <Popover
                data-testid='popover'
                open
                anchor={buttonRef}
              >
                Basil
              </Popover>
              <button
                ref={buttonRef}
                style={{
                  position: 'fixed',
                  top: 100,
                  left: 200
                }}
              >
                Filter
              </button>
            </>
          )
        }

        render(
          <StrictMode>
            <Page/>
          </StrictMode>
        )

        const popover = screen.getByTestId('popover')

        expect(popover).toHaveTextContent('Basil')
        expect(popover.getBoundingClientRect().left).toBe(200)
      })

      it('should move to another anchor', () => {
        const first = {
          current: document.createElement('button')
        }
        const second = {
          current: document.createElement('button')
        }

        first.current.style.cssText = 'position: fixed; top: 100px; left: 100px'
        second.current.style.cssText = 'position: fixed; top: 100px; left: 300px'
        document.body.append(first.current, second.current)

        const { rerender } = render(
          <Popover
            data-testid='popover'
            open
            anchor={first}
          />
        )
        const popover = screen.getByTestId('popover')

        expect(popover.getBoundingClientRect().left).toBe(100)

        rerender(
          <Popover
            data-testid='popover'
            open
            anchor={second}
          />
        )

        expect(popover.getBoundingClientRect().left).toBe(300)

        first.current.remove()
        second.current.remove()
      })

      it('should move to an anchor that has become another element', () => {
        function Page({ as: Anchor }: { as: 'button' | 'summary' }) {
          const anchorRef = useRef<HTMLElement>(null)

          return (
            <>
              <Anchor
                ref={anchorRef as never}
                style={{
                  position: 'fixed',
                  top: 100,
                  left: Anchor === 'button' ? 100 : 300
                }}
              >
                Filter
              </Anchor>
              <Popover
                data-testid='popover'
                open
                anchor={anchorRef}
              />
            </>
          )
        }

        const { rerender } = render(
          <Page as='button'/>
        )
        const popover = screen.getByTestId('popover')

        expect(popover.getBoundingClientRect().left).toBe(100)

        rerender(
          <Page as='summary'/>
        )

        expect(popover.getBoundingClientRect().left).toBe(300)
      })

      it('should ask its owner to close by Escape', async () => {
        const onCancel = vi.fn()

        render(
          <Owner onCancel={onCancel}/>
        )

        const popover = await open()

        await userEvent.keyboard('{Escape}')

        expect(isOpen(popover)).toBe(false)
        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should ask its owner to close by a press outside', async () => {
        const onCancel = vi.fn()

        render(
          <>
            <Owner onCancel={onCancel}>
              <p>Basil</p>
            </Owner>
            <p
              style={{
                marginTop: 100
              }}
            >
              Garden
            </p>
          </>
        )

        const popover = await open()

        await userEvent.click(screen.getByText('Basil'))

        expect(isOpen(popover)).toBe(true)

        await userEvent.click(screen.getByText('Garden'))

        expect(isOpen(popover)).toBe(false)
        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should ask its owner to close by focus that goes outside and leave it there', async () => {
        render(
          <>
            <Owner>
              <button>Water</button>
            </Owner>
            <button>Garden</button>
          </>
        )

        const popover = await open()

        await userEvent.tab()

        expect(screen.getByText('Water')).toHaveFocus()
        expect(isOpen(popover)).toBe(true)

        await userEvent.tab()

        expect(screen.getByText('Garden')).toHaveFocus()
        expect(isOpen(popover)).toBe(false)
      })

      it('should stay when its owner keeps it open', async () => {
        const onCancel = vi.fn()

        render(
          <Popover
            data-testid='popover'
            open
            anchor={{
              current: null
            }}
            onCancel={onCancel}
          />
        )

        await userEvent.keyboard('{Escape}')
        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledTimes(2)
        expect(isOpen(screen.getByTestId('popover'))).toBe(true)
      })

      it('should ask the owner of the last render', async () => {
        const onCancel = vi.fn()
        const anchor = {
          current: null
        }
        const { rerender } = render(
          <Popover
            open
            anchor={anchor}
            onCancel={vi.fn()}
          />
        )

        rerender(
          <Popover
            open
            anchor={anchor}
            onCancel={onCancel}
          />
        )
        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should close before the dialog around it', async () => {
        const onCancel = vi.fn()

        render(
          <Dialog
            open
            onCancel={onCancel}
            aria-label='Garden'
          >
            <Owner/>
          </Dialog>
        )

        const popover = await open()

        await userEvent.keyboard('{Escape}')

        expect(isOpen(popover)).toBe(false)
        expect(onCancel).not.toHaveBeenCalled()

        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should leave Escape to the dialog around it when nobody hears of it', async () => {
        const onCancel = vi.fn()

        render(
          <Dialog
            open
            onCancel={onCancel}
            aria-label='Garden'
          >
            <Popover
              open
              anchor={{
                current: null
              }}
            />
          </Dialog>
        )

        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should close after the popover inside it', async () => {
        render(
          <Owner>
            <Owner label='Tags'/>
          </Owner>
        )

        const outer = await open()
        const inner = await open('Tags')

        await userEvent.keyboard('{Escape}')

        expect(isOpen(inner)).toBe(false)
        expect(isOpen(outer)).toBe(true)

        await userEvent.keyboard('{Escape}')

        expect(isOpen(outer)).toBe(false)
      })

      it('should leave focus on opening and give it back on closing', async () => {
        render(
          <Owner>
            <button>Water</button>
          </Owner>
        )

        await open()

        expect(screen.getByText('Filter')).toHaveFocus()

        await userEvent.tab()
        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Filter')).toHaveFocus()
      })

      it('should take focus at a press on its words and give it back on closing', async () => {
        render(
          <Owner>
            <p>Basil</p>
          </Owner>
        )

        const popover = await open()

        await userEvent.click(screen.getByText('Basil'))

        expect(popover).toHaveFocus()

        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Filter')).toHaveFocus()
      })

      it('should be a stop of Tab when asked', async () => {
        render(
          <Owner tabIndex={0}>
            <p>Basil</p>
          </Owner>
        )

        const popover = await open()

        await userEvent.tab()

        expect(popover).toHaveFocus()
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

      it('should tell that it has opened once its contents are in it', async () => {
        const onOpen = vi.fn((popover: HTMLElement) => popover.textContent)

        render(
          <Owner onOpen={onOpen}>Basil</Owner>
        )

        expect(onOpen).not.toHaveBeenCalled()

        const popover = await open()

        expect(onOpen).toHaveBeenCalledExactlyOnceWith(popover)
        expect(onOpen).toHaveReturnedWith('Basil')
      })

      it('should tell it of one that is open from the start', () => {
        const onOpen = vi.fn((popover: HTMLElement) => popover.textContent)

        render(
          <Popover
            open
            anchor={{
              current: null
            }}
            onOpen={onOpen}
          >
            Basil
          </Popover>
        )

        expect(onOpen).toHaveBeenCalledOnce()
        expect(onOpen).toHaveReturnedWith('Basil')
      })

      it('should start focus in it by `startFocus`, as it turns back on its way out too', async () => {
        const style = document.createElement('style')

        style.textContent = TRANSITION
        document.head.append(style)
        render(
          <Owner
            className='fading'
            onOpen={startFocus}
          >
            <p>Basil</p>
            <input/>
          </Owner>
        )

        const popover = await open()
        const field = screen.getByRole('textbox')

        expect(field).toHaveFocus()

        screen.getByText('Filter').click()
        await waitFor(() => expect(popover).toHaveAttribute('data-hiding'))

        expect(screen.getByText('Filter')).toHaveFocus()

        screen.getByText('Filter').click()
        await waitFor(() => expect(popover).not.toHaveAttribute('data-hiding'))

        expect(field).toHaveFocus()

        style.remove()
      })

      it('should close under a dialog that it opens, which gives focus back to its opener', async () => {
        function Page() {
          const [asked, setAsked] = useState(false)

          return (
            <>
              <Owner>
                <button onClick={() => setAsked(true)}>Delete</button>
              </Owner>
              <Dialog
                open={asked}
                onClose={() => setAsked(false)}
                aria-label='Delete'
              >
                <button>Cancel</button>
              </Dialog>
            </>
          )
        }

        render(
          <Page/>
        )

        const popover = await open()

        await userEvent.click(screen.getByText('Delete'))

        expect(screen.getByText('Cancel')).toHaveFocus()
        expect(isOpen(popover)).toBe(false)

        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Filter')).toHaveFocus()
      })

      it('should give focus back when it is taken out of the page open', async () => {
        const onCancel = vi.fn()
        const anchor = {
          current: null
        }
        const { rerender } = render(
          <button>Filter</button>
        )

        screen.getByText('Filter').focus()
        rerender(
          <>
            <button>Filter</button>
            <Popover
              open
              anchor={anchor}
              onCancel={onCancel}
            >
              <button>Water</button>
            </Popover>
          </>
        )
        await userEvent.click(screen.getByText('Water'))

        expect(screen.getByText('Water')).toHaveFocus()

        rerender(
          <button>Filter</button>
        )

        expect(screen.getByText('Filter')).toHaveFocus()
        expect(onCancel).not.toHaveBeenCalled()
      })

      it('should keep its contents until it has left and tell that it has', async () => {
        const style = document.createElement('style')
        const onClose = vi.fn()

        style.textContent = TRANSITION
        document.head.append(style)
        render(
          <Owner
            className='fading'
            onClose={onClose}
          >
            <p>Basil</p>
          </Owner>
        )

        const popover = await open()

        fireEvent.keyDown(popover, {
          key: 'Escape'
        })

        expect(popover).toHaveAttribute('data-hiding')
        expect(popover).toHaveTextContent('Basil')
        expect(onClose).not.toHaveBeenCalled()

        await waitFor(() => expect(onClose).toHaveBeenCalledOnce())

        expect(isOpen(popover)).toBe(false)
        expect(popover).toBeEmptyDOMElement()

        style.remove()
      })

      it('should not take the close of what is inside for its own', async () => {
        const onClose = vi.fn()
        const onToggle = vi.fn()
        const tree = (open: boolean) => (
          <Popover
            open
            anchor={{
              current: null
            }}
            onClose={onClose}
            onToggle={onToggle}
          >
            <Popover
              open={open}
              anchor={{
                current: null
              }}
            />
            <details
              data-testid='details'
              open={open}
            />
          </Popover>
        )
        const { rerender } = render(tree(true))
        const closed = new Promise<void>((resolve) => {
          screen.getByTestId('details').addEventListener('toggle', ({ newState }) => {
            if (newState === 'closed') {
              resolve()
            }
          })
        })

        rerender(tree(false))
        await closed

        expect(onToggle).toHaveBeenCalled()
        expect(onClose).not.toHaveBeenCalled()
      })

      it('should turn back on its way out', async () => {
        const style = document.createElement('style')

        style.textContent = TRANSITION
        document.head.append(style)
        render(
          <Owner className='fading'>
            <p>Basil</p>
          </Owner>
        )

        const popover = await open()

        screen.getByText('Filter').click()
        await waitFor(() => expect(popover).toHaveAttribute('data-hiding'))

        const left = Promise.allSettled(popover.getAnimations().map(({ finished }) => finished))

        screen.getByText('Filter').click()
        await left

        await waitFor(() => expect(popover).not.toHaveAttribute('data-hiding'))

        expect(isOpen(popover)).toBe(true)
        expect(popover).toHaveTextContent('Basil')

        style.remove()
      })

      it('should hold against the styles of the application', async () => {
        const style = document.createElement('style')

        style.textContent = '.custom { display: flex; position-area: block-end span-inline-start }'
        document.head.append(style)
        render(
          <div
            style={{
              textAlign: 'end'
            }}
          >
            <Owner className='custom'>Basil</Owner>
          </div>
        )

        expect(screen.getByTestId('Filter')).not.toBeVisible()

        const popover = await open()

        expect(getComputedStyle(popover).display).toBe('flex')
        expect(popover.getBoundingClientRect().right).toBeCloseTo(screen.getByText('Filter').getBoundingClientRect().right)

        style.remove()
      })

      it('should give its element to ref', () => {
        const ref = vi.fn()

        render(
          <Popover
            ref={ref}
            data-testid='popover'
            open
            anchor={{
              current: null
            }}
          />
        )

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByTestId('popover'))
      })
    })
  })
})
