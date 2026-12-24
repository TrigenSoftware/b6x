import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  cleanup,
  render,
  screen,
  waitFor
} from '@testing-library/react'
import {
  createRef,
  useRef,
  useState
} from 'react'
import { Button } from '../Button/index.ts'
import { Dialog } from '../Dialog/index.ts'
import {
  type TooltipProps,
  Tooltip
} from './Tooltip.tsx'

function More(props: Omit<TooltipProps, 'anchor'>) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button
        ref={buttonRef}
        aria-label='More'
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

function getTooltip() {
  return screen.getByText('More actions')
}

function wait(time: number) {
  return new Promise(resolve => setTimeout(resolve, time))
}

describe('react', () => {
  describe('components', () => {
    describe('Tooltip', () => {
      beforeEach(async () => {
        // The mouse stays where the one before it has left it
        render(
          <p>
            Garden
          </p>
        )
        await userEvent.hover(screen.getByText('Garden'))
        await userEvent.keyboard('{Shift}')
        cleanup()
      })

      afterEach(() => {
        document.head.querySelector('[data-custom]')?.remove()
      })

      it('should show at its anchor as a mouse rests on it', async () => {
        render(
          <More/>
        )

        expect(getTooltip()).not.toBeVisible()

        await userEvent.hover(screen.getByLabelText('More'))

        expect(getTooltip()).not.toBeVisible()

        await waitFor(() => expect(getTooltip()).toBeVisible())

        const anchorBox = screen.getByLabelText('More').getBoundingClientRect()

        expect(getTooltip().getBoundingClientRect().top).toBeCloseTo(anchorBox.bottom)
      })

      it('should stand beside its anchor where there is no room under it or over it', async () => {
        render(
          <More/>
        )

        const anchor = screen.getByLabelText('More')

        anchor.style.cssText = 'position: fixed; inset: 0 auto 0 0; inline-size: 40px'
        await userEvent.hover(anchor)
        await waitFor(() => expect(getTooltip()).toBeVisible())

        expect(getTooltip().getBoundingClientRect().left).toBeCloseTo(40)
      })

      it('should turn to the other side of its anchor from the one it is put on', async () => {
        render(
          <More
            style={{
              positionArea: 'inline-end'
            }}
          />
        )

        const anchor = screen.getByLabelText('More')

        anchor.style.cssText = 'position: fixed; inset: 100px 0 auto auto; inline-size: 40px'
        await userEvent.hover(anchor)
        await waitFor(() => expect(getTooltip()).toBeVisible())

        expect(getTooltip().getBoundingClientRect().right).toBeCloseTo(anchor.getBoundingClientRect().left)
      })

      it('should wait as long as it is told', async () => {
        render(
          <More delay={50}/>
        )
        // Not a moment after the one before it
        await wait(100)
        await userEvent.hover(screen.getByLabelText('More'))
        await wait(150)

        expect(getTooltip()).toBeVisible()
      })

      it('should not be heard', () => {
        render(
          <More/>
        )

        expect(getTooltip()).toHaveAttribute('aria-hidden', 'true')
        expect(screen.getByLabelText('More')).not.toHaveAttribute('aria-describedby')
      })

      it('should hear an anchor that has become another element', async () => {
        function Owner() {
          const [link, setLink] = useState(false)
          const ref = useRef<HTMLElement>(null)

          return (
            <>
              {link
                ? (
                  <Button
                    ref={ref as never}
                    as='a'
                    href='#more'
                  >
                    More
                  </Button>
                )
                : (
                  <button
                    ref={ref as never}
                    onClick={() => setLink(true)}
                  >
                    More
                  </button>
                )}
              <Tooltip anchor={ref}>More actions</Tooltip>
            </>
          )
        }

        render(
          <Owner/>
        )
        await userEvent.click(screen.getByText('More'))
        await userEvent.keyboard('{Tab}')
        await waitFor(() => expect(getTooltip()).toBeVisible())
      })

      it('should leave a dialog around it open as Escape hides it', async () => {
        render(
          <Dialog
            open
            aria-label='Basil'
          >
            <Button>Water</Button>
            <More/>
          </Dialog>
        )
        await userEvent.keyboard('{Tab}')
        await waitFor(() => expect(getTooltip()).toBeVisible())
        await userEvent.keyboard('{Escape}')

        expect(getTooltip()).not.toBeVisible()
        expect(screen.getByRole('dialog')).toHaveAttribute('open')
      })

      it('should give way to the styles of the application, but not once it is closed', async () => {
        const style = document.createElement('style')

        style.dataset.custom = ''
        style.textContent = '.custom { display: flex; position-area: block-start }'
        // Before those of the component, which then win at the same specificity
        document.head.prepend(style)
        render(
          <div
            style={{
              paddingBlock: '100px'
            }}
          >
            <More className='custom'/>
          </div>
        )

        expect(getTooltip()).not.toBeVisible()

        await userEvent.hover(screen.getByLabelText('More'))
        await waitFor(() => expect(getTooltip()).toBeVisible())

        expect(getTooltip()).toHaveStyle({
          display: 'flex'
        })
        expect(getTooltip().getBoundingClientRect().bottom)
          .toBeCloseTo(screen.getByLabelText('More').getBoundingClientRect().top)
      })

      it('should pass its props and its ref on', () => {
        const ref = createRef<HTMLDivElement>()

        render(
          <More
            ref={ref}
            id='more-tooltip'
          />
        )

        expect(getTooltip()).toHaveAttribute('id', 'more-tooltip')
        expect(ref.current).toBe(getTooltip())
      })

      it('should take only what works', () => {
        expectTypeOf<TooltipProps>().not.toHaveProperty('popover')
        expectTypeOf<TooltipProps['data-hiding']>().toEqualTypeOf<undefined>()
        expectTypeOf<object>().not.toExtend<Pick<TooltipProps, 'anchor'>>()
      })
    })
  })
})
