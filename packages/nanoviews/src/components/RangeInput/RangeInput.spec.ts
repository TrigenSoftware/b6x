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
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  component$,
  form
} from 'nanoviews'
import {
  type RangeInputProps,
  RangeInput
} from './RangeInput.ts'

const Volume = component$((props: RangeInputProps) => (
  RangeInput({
    'aria-label': 'Volume',
    ...props
  })
))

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

describe('nanoviews', () => {
  describe('components', () => {
    describe('RangeInput', () => {
      it('should render a range', () => {
        render(Volume({
          max: 200,
          value: 150
        }))

        expect(getRange()).toHaveAttribute('type', 'range')
        expect(getRange()).toHaveValue('150')
      })

      // Nanoviews writes the attributes in the order they are given, and the browser holds a plain value to
      // the bounds it has by then
      it.fails('should take a `value` given before its bounds', () => {
        render(Volume({
          value: 150,
          max: 200
        }))

        expect(getRange()).toHaveValue('150')
      })

      it('should come back to its `value` once its bounds let it', () => {
        const $max = signal(100)

        render(Volume({
          max: $max,
          value: signal('150')
        }))
        $max(200)

        expect(getRange()).toHaveValue('150')
      })

      it('should take neither `type` nor `readOnly`, which does not hold a range', () => {
        expectTypeOf<RangeInputProps>().not.toHaveProperty('type')
        expectTypeOf<RangeInputProps>().not.toHaveProperty('readOnly')
      })

      it('should give its element to `ref`', () => {
        const ref = vi.fn()

        render(Volume({
          ref
        }))

        expect(ref).toHaveBeenCalledExactlyOnceWith(getRange())
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(Volume({
          class: 'custom',
          busy: true
        }))

        expect(getComputedStyle(getRange()).cursor).toBe('help')

        style.remove()
      })

      it('should call the handlers when not busy', async () => {
        const $volume = signal('50')
        const onTouchStart = vi.fn()
        const onMouseDownCapture = vi.fn()
        const onKeyDownCapture = vi.fn()
        const onInputCapture = vi.fn()
        const onChangeCapture = vi.fn()

        render(Volume({
          value: $volume,
          onTouchStart,
          onMouseDownCapture,
          onKeyDownCapture,
          onInputCapture,
          onChangeCapture
        }))

        expect(fireEvent.touchStart(getRange())).toBe(true)
        expect(onTouchStart).toHaveBeenCalledOnce()

        await pressEnd()

        expect($volume()).toBe('100')
        expect(onMouseDownCapture).toHaveBeenCalledOnce()

        await userEvent.keyboard('{ArrowLeft}')

        expect($volume()).toBe('99')
        expect(onKeyDownCapture).toHaveBeenCalledOnce()
        expect(onInputCapture).toHaveBeenCalledTimes(2)
        expect(onChangeCapture).toHaveBeenCalledTimes(2)
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(Volume({
            busy: $busy
          }))
          getRange().focus()

          expect(getRange()).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(getRange()).toHaveAttribute('aria-disabled', 'true')
          expect(getRange()).toBeEnabled()
          expect(getRange()).toHaveFocus()
        })

        it('should refuse a press', async () => {
          const onMouseDown = vi.fn()

          render(Volume({
            busy: true,
            onMouseDown
          }))
          await pressEnd()

          expect(getRange()).toHaveValue('50')
          expect(onMouseDown).not.toHaveBeenCalled()
        })

        it('should refuse a finger until it is busy no more', () => {
          const $busy = signal(true)
          const onTouchStart = vi.fn()

          render(Volume({
            busy: $busy,
            onTouchStart
          }))

          expect(fireEvent.touchStart(getRange())).toBe(false)
          expect(onTouchStart).not.toHaveBeenCalled()

          $busy(false)

          expect(fireEvent.touchStart(getRange())).toBe(true)
          expect(onTouchStart).toHaveBeenCalledOnce()
        })

        it('should refuse the keys that move the thumb', async () => {
          const onKeyDown = vi.fn()

          render(Volume({
            busy: true,
            onKeyDown
          }))
          getRange().focus()
          await userEvent.keyboard('{ArrowLeft}{ArrowUp}{Home}{End}{PageUp}{PageDown}k')

          expect(getRange()).toHaveValue('50')
          expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
            key: 'k'
          }))
        })

        it('should let focus go by Tab', async () => {
          render(Volume({
            busy: true
          }))
          getRange().focus()
          await userEvent.tab()

          expect(getRange()).not.toHaveFocus()
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(() => (
            form({
              onInput,
              onChange
            })(
              Volume({
                busy: true,
                onInput,
                onChange
              })
            )
          ))
          fireEvent.input(getRange(), {
            target: {
              value: 70
            }
          })
          fireEvent.change(getRange())

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a range bound to a signal back', () => {
          const $volume = signal('50')
          const $busy = signal(true)

          render(Volume({
            value: $volume,
            busy: $busy
          }))
          fireEvent.input(getRange(), {
            target: {
              value: 70
            }
          })

          expect(getRange()).toHaveValue('50')
          expect($volume()).toBe('50')

          $busy(false)
          fireEvent.input(getRange(), {
            target: {
              value: 70
            }
          })

          expect(getRange()).toHaveValue('70')
          expect($volume()).toBe('70')
        })

        it('should not be busy when disabled', () => {
          render(Volume({
            busy: true,
            disabled: true
          }))

          expect(getRange()).toBeDisabled()
          expect(getRange()).not.toHaveAttribute('aria-disabled')
          expect(fireEvent.touchStart(getRange())).toBe(true)
        })
      })
    })
  })
})
