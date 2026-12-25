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
import type { DateInputType } from '@b6x/common'
import {
  type Signalish,
  signal
} from 'nanoviews/store'
import {
  component$,
  form,
  fragment,
  label
} from 'nanoviews'
import {
  type DateInputProps,
  DateInput
} from './DateInput.ts'

const DAY = '2026-10-31'
const ANOTHER_DAY = '2026-11-01'
const Day = component$((props: DateInputProps) => (
  fragment(
    label({
      for: 'day'
    })(
      'Day'
    ),
    DateInput({
      id: 'day',
      ...props
    })
  )
))

function getDay() {
  return screen.getByLabelText<HTMLInputElement>('Day')
}

// The button of the calendar, at the end of the field
async function pressCalendar() {
  const { width, height } = getDay().getBoundingClientRect()

  await userEvent.click(getDay(), {
    force: true,
    position: {
      x: width - 10,
      y: height / 2
    }
  })
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('DateInput', () => {
      it('should render a field of a day', () => {
        render(Day({
          defaultValue: DAY
        }))

        expect(getDay()).toHaveAttribute('type', 'date')
        expect(getDay()).toHaveValue(DAY)
      })

      it('should render a field of a time', () => {
        render(Day({
          type: 'time',
          defaultValue: '10:30'
        }))

        expect(getDay()).toHaveAttribute('type', 'time')
        expect(getDay()).toHaveValue('10:30')
      })

      it('should take only the types that every browser has a field for', () => {
        expectTypeOf<DateInputProps['type']>().toEqualTypeOf<Signalish<DateInputType | undefined> | undefined>()
        expectTypeOf<'datetime-local'>().toExtend<DateInputProps['type']>()
        expectTypeOf<'month'>().not.toExtend<DateInputProps['type']>()
        expectTypeOf<'week'>().not.toExtend<DateInputProps['type']>()
        expectTypeOf<'text'>().not.toExtend<DateInputProps['type']>()
      })

      it('should take no `readOnly`, which does not hold a date', () => {
        expectTypeOf<DateInputProps>().not.toHaveProperty('readOnly')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(Day({
          class: 'custom',
          busy: true
        }))

        expect(getComputedStyle(getDay()).cursor).toBe('help')

        style.remove()
      })

      it('should open by a press of the button of its calendar', async () => {
        render(Day())
        await pressCalendar()

        expect(getDay().matches(':open')).toBe(true)
      })

      it('should call the handlers when not busy', async () => {
        const $value = signal(DAY)
        const onMouseDownCapture = vi.fn()
        const onClickCapture = vi.fn()
        const onKeyDownCapture = vi.fn()
        const onKeyUpCapture = vi.fn()
        const onFocus = vi.fn()
        const onInputCapture = vi.fn()
        const onChangeCapture = vi.fn()

        render(Day({
          value: $value,
          onMouseDownCapture,
          onClickCapture,
          onKeyDownCapture,
          onKeyUpCapture,
          onFocus,
          onInputCapture,
          onChangeCapture
        }))
        await userEvent.click(getDay())

        expect(onMouseDownCapture).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
        expect(onFocus).toHaveBeenCalledOnce()

        await userEvent.keyboard('{Backspace}')

        expect($value()).toBe('')
        expect(onKeyDownCapture).toHaveBeenCalledOnce()
        expect(onKeyUpCapture).toHaveBeenCalledOnce()
        expect(onInputCapture).toHaveBeenCalledOnce()
        expect(onChangeCapture).toHaveBeenCalledOnce()
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(Day({
            busy: $busy
          }))
          getDay().focus()

          expect(getDay()).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(getDay()).toHaveAttribute('aria-disabled', 'true')
          expect(getDay()).toBeEnabled()
          expect(getDay()).toHaveFocus()
        })

        it('should refuse a press', async () => {
          const onMouseDown = vi.fn()
          const onClick = vi.fn()

          render(Day({
            busy: true,
            onMouseDown,
            onClick
          }))
          await pressCalendar()

          expect(getDay().matches(':open')).toBe(false)
          expect(onMouseDown).not.toHaveBeenCalled()
          expect(onClick).not.toHaveBeenCalled()
        })

        it('should refuse the keys that change it or open its calendar', async () => {
          const onKeyDown = vi.fn()

          render(Day({
            defaultValue: DAY,
            busy: true,
            onKeyDown
          }))
          getDay().focus()
          await userEvent.keyboard('{ArrowUp}1{Backspace}{F4} {Alt>}{ArrowDown}')

          expect(getDay()).toHaveValue(DAY)
          expect(getDay().matches(':open')).toBe(false)
          expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
            key: 'Alt'
          }))
        })

        it('should refuse Space as it goes up, which opens the calendar in Safari', () => {
          const onKeyUp = vi.fn()

          render(Day({
            busy: true,
            onKeyUp
          }))

          expect(fireEvent.keyUp(getDay(), {
            key: ' '
          })).toBe(false)
          expect(onKeyUp).not.toHaveBeenCalled()
        })

        it('should let focus go by Tab', async () => {
          const onKeyDown = vi.fn()

          render(Day({
            busy: true,
            onKeyDown
          }))
          getDay().focus()
          await userEvent.keyboard('{Shift>}{Tab}')

          expect(getDay()).not.toHaveFocus()
          expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({
            key: 'Tab'
          }))
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(() => (
            form({
              onInput,
              onChange
            })(
              Day({
                busy: true,
                onInput,
                onChange
              })
            )
          ))
          fireEvent.input(getDay(), {
            target: {
              value: DAY
            }
          })
          fireEvent.change(getDay())

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a field bound to a signal back', () => {
          const $value = signal(DAY)
          const $busy = signal(true)

          render(Day({
            value: $value,
            busy: $busy
          }))
          fireEvent.input(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })

          expect(getDay()).toHaveValue(DAY)
          expect($value()).toBe(DAY)

          $busy(false)
          fireEvent.input(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })

          expect(getDay()).toHaveValue(ANOTHER_DAY)
          expect($value()).toBe(ANOTHER_DAY)
        })

        it('should not be busy when disabled', () => {
          render(Day({
            busy: true,
            disabled: true
          }))

          expect(getDay()).toBeDisabled()
          expect(getDay()).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
