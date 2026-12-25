import {
  createRef,
  useState
} from 'react'
import {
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
  screen
} from '@testing-library/react'
import { useNumberState } from '../../hooks/index.ts'
import {
  type RangeInputProps,
  RangeInput
} from './RangeInput.tsx'

function Volume(props: RangeInputProps) {
  return (
    <RangeInput
      aria-label='Volume'
      {...props}
    />
  )
}

function ControlledVolume(props: RangeInputProps) {
  const [volume, setVolume] = useState(50)

  return (
    <Volume
      {...props}
      value={volume}
      onChange={event => setVolume(event.target.valueAsNumber)}
    />
  )
}

function getRange() {
  return screen.getByRole<HTMLInputElement>('slider', {
    name: 'Volume'
  })
}

// Near the end of the line
async function pressEnd() {
  const { width, height } = getRange().getBoundingClientRect()

  await userEvent.click(getRange(), {
    force: true,
    position: {
      x: width - 4,
      y: height / 2
    }
  })
}

describe('react', () => {
  describe('components', () => {
    describe('RangeInput', () => {
      it('should render a range', () => {
        render(
          <Volume
            max={200}
            defaultValue={150}
          />
        )

        expect(getRange()).toHaveAttribute('type', 'range')
        expect(getRange()).toHaveValue('150')
      })

      it('should take the props of the state of a number', async () => {
        function NumberVolume() {
          const [volume, , volumeProps] = useNumberState(50)

          return (
            <>
              <Volume {...volumeProps}/>
              {`At ${volume}`}
            </>
          )
        }

        render(
          <NumberVolume/>
        )
        getRange().focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(getRange()).toHaveValue('51')
        expect(screen.getByText('At 51')).toBeInTheDocument()
      })

      it('should take neither `type` nor `readOnly`, which does not hold a range', () => {
        expectTypeOf<RangeInputProps>().not.toHaveProperty('type')
        expectTypeOf<RangeInputProps>().not.toHaveProperty('readOnly')
      })

      it('should give its element to `ref`', () => {
        const ref = createRef<HTMLInputElement>()

        render(
          <Volume ref={ref}/>
        )

        expect(ref.current).toBe(getRange())
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(
          <Volume
            className='custom'
            busy
          />
        )

        expect(getComputedStyle(getRange()).cursor).toBe('help')

        style.remove()
      })

      it('should call the handlers when not busy', async () => {
        const onTouchStart = vi.fn()
        const onMouseDownCapture = vi.fn()
        const onKeyDownCapture = vi.fn()
        const onInput = vi.fn()
        const onChange = vi.fn()

        render(
          <Volume
            onTouchStart={onTouchStart}
            onMouseDownCapture={onMouseDownCapture}
            onKeyDownCapture={onKeyDownCapture}
            onInput={onInput}
            onChange={onChange}
          />
        )

        expect(fireEvent.touchStart(getRange())).toBe(true)
        expect(onTouchStart).toHaveBeenCalledOnce()

        await pressEnd()

        expect(getRange()).toHaveValue('100')
        expect(onMouseDownCapture).toHaveBeenCalledOnce()

        await userEvent.keyboard('{ArrowLeft}')

        expect(getRange()).toHaveValue('99')
        expect(onKeyDownCapture).toHaveBeenCalledOnce()
        expect(onInput).toHaveBeenCalledTimes(2)
        expect(onChange).toHaveBeenCalledTimes(2)
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <Volume/>
          )

          getRange().focus()
          rerender(
            <Volume busy/>
          )

          expect(getRange()).toHaveAttribute('aria-disabled', 'true')
          expect(getRange()).toBeEnabled()
          expect(getRange()).toHaveFocus()
        })

        it('should refuse a press', async () => {
          const onMouseDown = vi.fn()

          render(
            <Volume
              busy
              onMouseDown={onMouseDown}
            />
          )
          await pressEnd()

          expect(getRange()).toHaveValue('50')
          expect(onMouseDown).not.toHaveBeenCalled()
        })

        it('should refuse a finger until it is busy no more', () => {
          const onTouchStart = vi.fn()
          const { rerender } = render(
            <Volume
              busy
              onTouchStart={onTouchStart}
            />
          )

          expect(fireEvent.touchStart(getRange())).toBe(false)
          expect(onTouchStart).not.toHaveBeenCalled()

          rerender(
            <Volume onTouchStart={onTouchStart}/>
          )

          expect(fireEvent.touchStart(getRange())).toBe(true)
          expect(onTouchStart).toHaveBeenCalledOnce()
        })

        it('should refuse the keys that move the thumb', async () => {
          const onKeyDown = vi.fn()

          render(
            <Volume
              busy
              onKeyDown={onKeyDown}
            />
          )
          getRange().focus()
          await userEvent.keyboard('{ArrowLeft}{ArrowUp}{Home}{End}{PageUp}{PageDown}k')

          expect(getRange()).toHaveValue('50')
          expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
            key: 'k'
          }))
        })

        it('should let focus go by Tab', async () => {
          render(
            <Volume busy/>
          )
          getRange().focus()
          await userEvent.tab()

          expect(getRange()).not.toHaveFocus()
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(
            <form
              onInput={onInput}
              onChange={onChange}
            >
              <Volume
                busy
                onInput={onInput}
                onChange={onChange}
              />
            </form>
          )
          fireEvent.input(getRange(), {
            target: {
              value: 70
            }
          })
          fireEvent.change(getRange())

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a controlled range back', () => {
          const { rerender } = render(
            <ControlledVolume busy/>
          )

          fireEvent.change(getRange(), {
            target: {
              value: 70
            }
          })

          expect(getRange()).toHaveValue('50')

          rerender(
            <ControlledVolume/>
          )
          fireEvent.change(getRange(), {
            target: {
              value: 70
            }
          })

          expect(getRange()).toHaveValue('70')
        })

        it('should not be busy when disabled', () => {
          render(
            <Volume
              busy
              disabled
            />
          )

          expect(getRange()).toBeDisabled()
          expect(getRange()).not.toHaveAttribute('aria-disabled')
          expect(fireEvent.touchStart(getRange())).toBe(true)
        })
      })
    })
  })
})
