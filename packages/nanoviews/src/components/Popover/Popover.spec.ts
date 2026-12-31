import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  fireEvent,
  render,
  screen,
  waitFor
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  button,
  component$,
  details,
  div,
  fragment,
  input,
  p,
  if_
} from 'nanoviews'
import { startFocus } from '../../index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type PopoverProps,
  Popover
} from './Popover.ts'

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
const Owner = component$(({
  label = 'Filter',
  onCancel,
  ...props
}: OwnerProps, children) => {
  const $open = signal(false)
  const $button = signal<HTMLButtonElement | null>(null)

  return fragment(
    button({
      ref: $button,
      onClick() {
        $open(!$open())
      }
    })(
      label
    ),
    Popover({
      'data-testid': label,
      ...props,
      open: $open,
      anchor: $button,
      onCancel(event) {
        onCancel?.(event)
        $open(false)
      }
    })(
      ...children
    )
  )
})

function isOpen(popover: HTMLElement) {
  return popover.matches(':popover-open')
}

async function open(label = 'Filter') {
  await userEvent.click(screen.getByText(label))

  return screen.getByTestId(label)
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('Popover', () => {
      it('should show its contents under its anchor while it is open', async () => {
        render(Owner()('Basil'))

        const popover = screen.getByTestId('Filter')

        expect(popover).not.toBeVisible()
        expect(popover).toHaveTextContent('')

        await open()

        const anchorBox = screen.getByText('Filter').getBoundingClientRect()
        const box = popover.getBoundingClientRect()

        expect(isOpen(popover)).toBe(true)
        expect(popover).toHaveTextContent('Basil')
        expect(box.left).toBeCloseTo(anchorBox.left)
        expect(box.top).toBeCloseTo(anchorBox.bottom)

        await open()

        expect(popover).not.toBeVisible()
        expect(popover).toHaveTextContent('')
      })

      it('should stand clear of its anchor when it is too wide for either side of it', async () => {
        render(Owner({
          style: {
            boxSizing: 'border-box',
            inlineSize: '70vi'
          }
        })(
          'Basil'
        ))

        const anchor = screen.getByText('Filter')

        anchor.style.cssText = 'position: fixed; inset: auto 45vi 0; inline-size: 10vi'

        const box = (await open()).getBoundingClientRect()

        expect(box.bottom).toBeCloseTo(anchor.getBoundingClientRect().top)
        expect(box.left).toBeGreaterThanOrEqual(0)
        expect(box.right).toBeLessThanOrEqual(window.innerWidth)
      })

      it('should find an anchor that comes after it', () => {
        const $button = signal<HTMLButtonElement | null>(null)

        render(fragment(
          Popover({
            'data-testid': 'popover',
            open: true,
            anchor: $button
          })(
            'Basil'
          ),
          button({
            ref: $button,
            style: {
              position: 'fixed',
              top: '100px',
              left: '200px'
            }
          })
        ))

        const popover = screen.getByTestId('popover')

        expect(popover).toHaveTextContent('Basil')
        expect(popover.getBoundingClientRect().left).toBe(200)
      })

      it('should move to another anchor', () => {
        const first = document.createElement('button')
        const second = document.createElement('button')
        const $anchor = signal<HTMLElement | null>(first)

        first.style.cssText = 'position: fixed; top: 100px; left: 100px'
        second.style.cssText = 'position: fixed; top: 100px; left: 300px'
        document.body.append(first, second)
        render(Popover({
          'data-testid': 'popover',
          open: true,
          anchor: $anchor
        }))

        const popover = screen.getByTestId('popover')

        expect(popover.getBoundingClientRect().left).toBe(100)

        $anchor(second)

        expect(popover.getBoundingClientRect().left).toBe(300)

        first.remove()
        second.remove()
      })

      it('should ask its owner to close by Escape', async () => {
        const onCancel = vi.fn()

        render(Owner({
          onCancel
        }))

        const popover = await open()

        await userEvent.keyboard('{Escape}')

        expect(isOpen(popover)).toBe(false)
        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should ask its owner to close by a press outside', async () => {
        const onCancel = vi.fn()

        render(fragment(
          Owner({
            onCancel
          })(
            p()('Basil')
          ),
          p({
            style: {
              marginTop: '100px'
            }
          })(
            'Garden'
          )
        ))

        const popover = await open()

        await userEvent.click(screen.getByText('Basil'))

        expect(isOpen(popover)).toBe(true)

        await userEvent.click(screen.getByText('Garden'))

        expect(isOpen(popover)).toBe(false)
        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should ask its owner to close by focus that goes outside and leave it there', async () => {
        render(fragment(
          Owner()(
            button()('Water')
          ),
          button()('Garden')
        ))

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

        render(Popover({
          'data-testid': 'popover',
          open: true,
          anchor: null,
          onCancel
        }))

        await userEvent.keyboard('{Escape}')
        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledTimes(2)
        expect(isOpen(screen.getByTestId('popover'))).toBe(true)
      })

      it('should close before the dialog around it', async () => {
        const onCancel = vi.fn()

        render(Dialog({
          open: true,
          onCancel,
          'aria-label': 'Garden'
        })(
          Owner()
        ))

        const popover = await open()

        await userEvent.keyboard('{Escape}')

        expect(isOpen(popover)).toBe(false)
        expect(onCancel).not.toHaveBeenCalled()

        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should leave Escape to the dialog around it when nobody hears of it', async () => {
        const onCancel = vi.fn()

        render(Dialog({
          open: true,
          onCancel,
          'aria-label': 'Garden'
        })(
          Popover({
            open: true,
            anchor: null
          })
        ))

        await userEvent.keyboard('{Escape}')

        expect(onCancel).toHaveBeenCalledOnce()
      })

      it('should close after the popover inside it', async () => {
        render(Owner()(
          Owner({
            label: 'Tags'
          })
        ))

        const outer = await open()
        const inner = await open('Tags')

        await userEvent.keyboard('{Escape}')

        expect(isOpen(inner)).toBe(false)
        expect(isOpen(outer)).toBe(true)

        await userEvent.keyboard('{Escape}')

        expect(isOpen(outer)).toBe(false)
      })

      it('should leave focus on opening and give it back on closing', async () => {
        render(Owner()(
          button()('Water')
        ))

        await open()

        expect(screen.getByText('Filter')).toHaveFocus()

        await userEvent.tab()
        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Filter')).toHaveFocus()
      })

      it('should take focus at a press on its words and give it back on closing', async () => {
        render(Owner()(
          p()('Basil')
        ))

        const popover = await open()

        await userEvent.click(screen.getByText('Basil'))

        expect(popover).toHaveFocus()

        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Filter')).toHaveFocus()
      })

      it('should be a stop of Tab when asked', async () => {
        render(Owner({
          tabIndex: 0
        })(
          p()('Basil')
        ))

        const popover = await open()

        await userEvent.tab()

        expect(popover).toHaveFocus()
      })

      it('should focus the control with autoFocus', async () => {
        render(Owner()(
          button()('Water'),
          input({
            autoFocus: true
          })
        ))

        await open()

        expect(screen.getByRole('textbox')).toHaveFocus()
      })

      it('should tell that it has opened once its contents are in it', async () => {
        const onOpen = vi.fn((popover: HTMLElement) => popover.textContent)

        render(Owner({
          onOpen
        })(
          'Basil'
        ))

        expect(onOpen).not.toHaveBeenCalled()

        const popover = await open()

        expect(onOpen).toHaveBeenCalledExactlyOnceWith(popover)
        expect(onOpen).toHaveReturnedWith('Basil')
      })

      it('should tell it of one that is open from the start', () => {
        const onOpen = vi.fn((popover: HTMLElement) => popover.textContent)

        render(Popover({
          open: true,
          anchor: null,
          onOpen
        })(
          'Basil'
        ))

        expect(onOpen).toHaveBeenCalledOnce()
        expect(onOpen).toHaveReturnedWith('Basil')
      })

      it('should tell it once, whatever signals are read then', async () => {
        const $plant = signal('Basil')
        const onOpen = vi.fn(() => $plant())

        render(Owner({
          onOpen
        })(
          $plant
        ))
        await open()
        $plant('Mint')

        expect(onOpen).toHaveBeenCalledOnce()
      })

      it('should start focus in it by `startFocus`, as it turns back on its way out too', async () => {
        const style = document.createElement('style')

        style.textContent = TRANSITION
        document.head.append(style)
        render(Owner({
          class: 'fading',
          onOpen: startFocus
        })(
          p()('Basil'),
          input()
        ))

        const popover = await open()
        const field = screen.getByRole('textbox')

        expect(field).toHaveFocus()

        screen.getByText('Filter').click()

        expect(popover).toHaveAttribute('data-hiding')
        expect(screen.getByText('Filter')).toHaveFocus()

        screen.getByText('Filter').click()

        expect(popover).not.toHaveAttribute('data-hiding')
        expect(field).toHaveFocus()

        style.remove()
      })

      it('should close under a dialog that it opens, which gives focus back to its opener', async () => {
        const $asked = signal(false)

        render(fragment(
          Owner()(
            button({
              onClick() {
                $asked(true)
              }
            })(
              'Delete'
            )
          ),
          Dialog({
            open: $asked,
            onClose() {
              $asked(false)
            },
            'aria-label': 'Delete'
          })(
            button()('Cancel')
          )
        ))

        const popover = await open()

        await userEvent.click(screen.getByText('Delete'))

        expect(screen.getByText('Cancel')).toHaveFocus()
        expect(isOpen(popover)).toBe(false)

        await userEvent.keyboard('{Escape}')

        expect(screen.getByText('Filter')).toHaveFocus()
      })

      it('should give focus back when it is taken out of the page open', async () => {
        const onCancel = vi.fn()
        const $there = signal(false)

        render(fragment(
          button()('Filter'),
          if_($there)(() => (
            Popover({
              open: true,
              anchor: null,
              onCancel
            })(
              button()('Water')
            )
          ))
        ))

        screen.getByText('Filter').focus()
        $there(true)
        await userEvent.click(screen.getByText('Water'))

        expect(screen.getByText('Water')).toHaveFocus()

        $there(false)

        expect(screen.getByText('Filter')).toHaveFocus()
        expect(onCancel).not.toHaveBeenCalled()
      })

      it('should keep its contents until it has left and tell that it has', async () => {
        const style = document.createElement('style')
        const onClose = vi.fn()

        style.textContent = TRANSITION
        document.head.append(style)
        render(Owner({
          class: 'fading',
          onClose
        })(
          p()('Basil')
        ))

        const popover = await open()

        fireEvent.keyDown(popover, {
          key: 'Escape'
        })

        expect(popover).toHaveAttribute('data-hiding')
        expect(popover).toHaveTextContent('Basil')
        expect(onClose).not.toHaveBeenCalled()

        await waitFor(() => expect(onClose).toHaveBeenCalledOnce())

        expect(isOpen(popover)).toBe(false)
        expect(popover).toHaveTextContent('')

        style.remove()
      })

      it('should not take the close of what is inside for its own', async () => {
        const onClose = vi.fn()
        const onToggle = vi.fn()
        const $open = signal(true)

        render(Popover({
          open: true,
          anchor: null,
          onClose,
          onToggle
        })(
          Popover({
            open: $open,
            anchor: null
          }),
          details({
            'data-testid': 'details',
            open: $open
          })
        ))

        const closed = new Promise<void>((resolve) => {
          screen.getByTestId('details').addEventListener('toggle', ({ newState }) => {
            if (newState === 'closed') {
              resolve()
            }
          })
        })

        $open(false)
        await closed

        expect(onToggle).toHaveBeenCalled()
        expect(onClose).not.toHaveBeenCalled()
      })

      it('should turn back on its way out', async () => {
        const style = document.createElement('style')

        style.textContent = TRANSITION
        document.head.append(style)
        render(Owner({
          class: 'fading'
        })(
          p()('Basil')
        ))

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
        render(div({
          style: {
            textAlign: 'end'
          }
        })(
          Owner({
            class: 'custom'
          })(
            'Basil'
          )
        ))

        expect(screen.getByTestId('Filter')).not.toBeVisible()

        const popover = await open()

        expect(getComputedStyle(popover).display).toBe('flex')
        expect(popover.getBoundingClientRect().right).toBeCloseTo(screen.getByText('Filter').getBoundingClientRect().right)

        style.remove()
      })

      it('should give its element to ref', () => {
        const ref = vi.fn()

        render(Popover({
          ref,
          'data-testid': 'popover',
          open: true,
          anchor: null
        }))

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByTestId('popover'))
      })
    })
  })
})
