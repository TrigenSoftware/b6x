import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  fireEvent,
  render,
  screen,
  waitFor
} from '@testing-library/react'
import {
  StrictMode,
  createRef,
  useState
} from 'react'
import { pull } from '../../shared/touch.mock.ts'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type ToastButtonProps,
  type ToastProps,
  type ToasterProps,
  Toast,
  ToastButton,
  Toaster
} from './Toaster.tsx'

const TRANSITION = `
  .fading {
    transition: opacity 100ms;
  }

  .fading[data-hiding] {
    opacity: 0;
  }
`

// An owner of a list of messages, which takes out each that has left
function Owner({
  messages = ['Basil saved', 'Mint saved'],
  toasterDuration,
  onClose,
  ...props
}: Omit<ToastProps, 'onClose'> & {
  messages?: string[]
  toasterDuration?: number
  onClose?(): void
}) {
  const [shown, setShown] = useState(messages)

  return (
    <>
      <button onClick={() => setShown([...shown, 'Dill saved'])}>Save</button>
      <Toaster
        aria-label='Messages'
        duration={toasterDuration}
      >
        {shown.map(message => (
          <Toast
            key={message}
            {...props}
            onClose={() => {
              onClose?.()
              // Two may leave at once
              setShown(now => now.filter(other => other !== message))
            }}
          >
            {message}
            <ToastButton
              as={Button}
              aria-label={`Close ${message}`}
            >
              ×
            </ToastButton>
          </Toast>
        ))}
      </Toaster>
    </>
  )
}

function getClose(message: string) {
  return screen.getByLabelText(`Close ${message}`)
}

describe('react', () => {
  describe('components', () => {
    describe('Toaster', () => {
      afterEach(() => {
        document.head.querySelector('[data-custom]')?.remove()
      })

      it('should be over the page and read what comes into it, from before its first toast on', async () => {
        render(
          <StrictMode>
            <Owner messages={[]}/>
          </StrictMode>
        )

        const toaster = screen.getByRole('region', {
          name: 'Messages'
        })

        expect(toaster).toHaveAttribute('aria-live', 'polite')
        expect(toaster.matches(':popover-open')).toBe(true)

        await userEvent.click(screen.getByText('Save'))

        expect(screen.getByRole('region')).toBe(toaster)
        expect(toaster).toHaveTextContent('Dill saved')
      })

      it('should be over a dialog that it is in', async () => {
        render(
          <Dialog
            open
            aria-label='Plant'
          >
            <p>Basil</p>
            <Owner/>
          </Dialog>
        )
        await userEvent.click(getClose('Basil saved'))

        expect(screen.queryByText('Basil saved')).toBeNull()
        expect(screen.getByText('Mint saved')).toBeVisible()
        expect(screen.getByRole('dialog')).toHaveAttribute('open')
      })

      it('should send its toasts away once the time it gives them is out', async () => {
        render(
          <Owner
            messages={[]}
            toasterDuration={100}
          />
        )
        // The mouse stays where the one before it has left it, on a toast
        await userEvent.hover(screen.getByText('Save'))
        fireEvent.click(screen.getByText('Save'))

        expect(screen.getByText('Dill saved')).toBeVisible()

        await waitFor(() => expect(screen.queryByText('Dill saved')).toBeNull())
      })

      it('should give way to the styles of the application', () => {
        const style = document.createElement('style')

        style.dataset.custom = ''
        style.textContent = '.custom { padding: 8px; pointer-events: auto }'
        // Before those of the component, which then win at the same specificity
        document.head.prepend(style)
        render(
          <Toaster className='custom'/>
        )

        expect(document.querySelector('section')).toHaveStyle({
          padding: '8px',
          pointerEvents: 'auto'
        })
      })

      it('should pass its props and its ref on', () => {
        const ref = createRef<HTMLElement>()

        render(
          <Toaster
            ref={ref}
            aria-label='Messages'
            aria-live='off'
          />
        )

        expect(screen.getByRole('region')).toBe(ref.current)
        expect(ref.current).toHaveAttribute('aria-live', 'off')
      })

      it('should take only what works', () => {
        expectTypeOf<ToasterProps>().not.toHaveProperty('popover')
      })

      describe('Toast', () => {
        it('should leave once its time is out', async () => {
          render(
            <Owner duration={100}/>
          )

          expect(screen.getByText('Basil saved')).toBeVisible()

          // The mouse stays where the one before it has left it, on a toast
          await userEvent.hover(screen.getByText('Save'))
          await waitFor(() => expect(screen.queryByText('Basil saved')).toBeNull())
          await waitFor(() => expect(screen.queryByText('Mint saved')).toBeNull())
        })

        it('should stay for a time of its own, whatever that of its toaster', async () => {
          const onClose = vi.fn()
          const onOtherClose = vi.fn()

          render(
            <>
              <button>Save</button>
              <Toaster duration={100}>
                <Toast
                  duration={Infinity}
                  onClose={onClose}
                >
                  Basil deleted
                </Toast>
                <Toast onClose={onOtherClose}>Mint saved</Toast>
              </Toaster>
            </>
          )
          await userEvent.hover(screen.getByText('Save'))
          await waitFor(() => expect(onOtherClose).toHaveBeenCalled())

          expect(onClose).not.toHaveBeenCalled()
        })

        it('should start its time anew as that changes', async () => {
          const onClose = vi.fn()
          const { rerender } = render(
            <Owner onClose={onClose}/>
          )

          await userEvent.hover(screen.getByText('Save'))
          await new Promise(resolve => setTimeout(resolve, 200))

          expect(onClose).not.toHaveBeenCalled()

          rerender(
            <Owner
              duration={100}
              onClose={onClose}
            />
          )
          await waitFor(() => expect(onClose).toHaveBeenCalled())
        })

        it('should stay until its motion is over', async () => {
          render(
            <>
              <style>
                {TRANSITION}
              </style>
              <Owner className='fading'/>
            </>
          )
          fireEvent.click(getClose('Basil saved'))

          expect(screen.getByText('Basil saved')).toHaveAttribute('data-hiding', '')

          await waitFor(() => expect(screen.queryByText('Basil saved')).toBeNull())
        })

        it('should go aside after a finger', () => {
          const onClose = vi.fn()

          render(
            <Toaster>
              <Toast onClose={onClose}>Basil saved</Toast>
            </Toaster>
          )
          pull(screen.getByText('Basil saved'), 0, -100)

          expect(screen.getByText('Basil saved')).toHaveAttribute('data-hiding', 'left')
          expect(onClose).toHaveBeenCalledOnce()
        })

        it('should call the latest handler as it has left', () => {
          const onFirstClose = vi.fn()
          const onClose = vi.fn()
          const { rerender } = render(
            <Toaster>
              <Toast onClose={onFirstClose}>Basil saved</Toast>
            </Toaster>
          )

          rerender(
            <Toaster>
              <Toast onClose={onClose}>Basil saved</Toast>
            </Toaster>
          )
          pull(screen.getByText('Basil saved'), 0, -100)

          expect(onFirstClose).not.toHaveBeenCalled()
          expect(onClose).toHaveBeenCalledOnce()
        })

        it('should give focus in it to the next one, and from the last back to where it was', async () => {
          render(
            <Owner/>
          )
          await userEvent.click(screen.getByText('Save'))
          getClose('Mint saved').focus()
          await userEvent.keyboard('{Enter}')

          expect(screen.getByText('Dill saved')).toHaveFocus()

          await userEvent.keyboard('{Tab}{Enter}')

          expect(screen.getByText('Basil saved')).toHaveFocus()

          await userEvent.keyboard('{Tab}{Enter}')

          expect(screen.getByText('Save')).toHaveFocus()
        })

        it('should give it to the next one also as its owner takes it out', () => {
          const renderToasts = (messages: string[]) => (
            <Toaster>
              {messages.map(message => (
                <Toast
                  key={message}
                  onClose={vi.fn()}
                >
                  {message}
                </Toast>
              ))}
            </Toaster>
          )
          const { rerender } = render(renderToasts(['Basil saved', 'Mint saved']))

          screen.getByText('Basil saved').focus()
          rerender(renderToasts(['Mint saved']))

          expect(screen.getByText('Mint saved')).toHaveFocus()
        })

        it('should pass its props and its ref on', () => {
          const ref = createRef<HTMLDivElement>()

          render(
            <Toaster>
              <Toast
                ref={ref}
                role='alert'
                onClose={vi.fn()}
              >
                Could not save Basil
              </Toast>
            </Toaster>
          )

          expect(screen.getByRole('alert')).toBe(ref.current)
        })

        it('should take only what works', () => {
          expectTypeOf<ToastProps['data-hiding']>().toEqualTypeOf<undefined>()
          expectTypeOf<object>().not.toExtend<Pick<ToastProps, 'onClose'>>()
        })
      })

      describe('ToastButton', () => {
        it('should send its toast away', async () => {
          const onClose = vi.fn()

          render(
            <Owner onClose={onClose}/>
          )
          await userEvent.click(getClose('Mint saved'))

          expect(screen.queryByText('Mint saved')).toBeNull()
          expect(screen.getByText('Basil saved')).toBeVisible()
          expect(onClose).toHaveBeenCalledOnce()
        })

        it('should leave it when its handler prevents that', async () => {
          const onClose = vi.fn()

          render(
            <Toaster>
              <Toast onClose={onClose}>
                Basil deleted
                <ToastButton
                  as={Button}
                  onClick={event => event.preventDefault()}
                >
                  Undo
                </ToastButton>
              </Toast>
            </Toaster>
          )
          await userEvent.click(screen.getByText('Undo'))

          expect(onClose).not.toHaveBeenCalled()
        })

        it('should take the props of what it renders', () => {
          type Props = ToastButtonProps<typeof Button>

          expectTypeOf<Props['busy']>().toEqualTypeOf<ButtonProps['busy']>()
          expectTypeOf<object>().not.toExtend<Pick<Props, 'as'>>()
        })
      })
    })
  })
})
