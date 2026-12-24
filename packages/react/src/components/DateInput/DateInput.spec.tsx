import { useState } from 'react'
import {
  afterEach,
  beforeEach,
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
import {
  type DateInputProps,
  DateInput
} from './DateInput.tsx'

const DAY = '2026-10-31'
const ANOTHER_DAY = '2026-11-01'

function Day(props: DateInputProps) {
  return (
    <>
      <label htmlFor='day'>Day</label>
      <DateInput
        id='day'
        {...props}
      />
    </>
  )
}

function ControlledDay({ initial = DAY, ...props }: DateInputProps & { initial?: string }) {
  const [value, setValue] = useState(initial)

  return (
    <Day
      {...props}
      value={value}
      onChange={event => setValue(event.target.value)}
    />
  )
}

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

describe('react', () => {
  describe('components', () => {
    describe('DateInput', () => {
      it('should render a field of a day', () => {
        render(
          <Day defaultValue={DAY}/>
        )

        expect(getDay()).toHaveAttribute('type', 'date')
        expect(getDay()).toHaveValue(DAY)
      })

      it('should render a field of a time', () => {
        render(
          <Day
            type='time'
            defaultValue='10:30'
          />
        )

        expect(getDay()).toHaveAttribute('type', 'time')
        expect(getDay()).toHaveValue('10:30')
      })

      it('should take only the types that every browser has a field for', () => {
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
        render(
          <Day
            className='custom'
            busy
          />
        )

        expect(getComputedStyle(getDay()).cursor).toBe('help')

        style.remove()
      })

      it('should open by a press of the button of its calendar', async () => {
        render(
          <Day/>
        )
        await pressCalendar()

        expect(getDay().matches(':open')).toBe(true)
      })

      it('should call the handlers when not busy', async () => {
        const onMouseDownCapture = vi.fn()
        const onClickCapture = vi.fn()
        const onKeyDownCapture = vi.fn()
        const onKeyUpCapture = vi.fn()
        const onFocus = vi.fn()
        const onInput = vi.fn()
        const onChange = vi.fn()

        render(
          <Day
            defaultValue={DAY}
            onMouseDownCapture={onMouseDownCapture}
            onClickCapture={onClickCapture}
            onKeyDownCapture={onKeyDownCapture}
            onKeyUpCapture={onKeyUpCapture}
            onFocus={onFocus}
            onInput={onInput}
            onChange={onChange}
          />
        )
        await userEvent.click(getDay())

        expect(onMouseDownCapture).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
        expect(onFocus).toHaveBeenCalledOnce()

        await userEvent.keyboard('{Backspace}')

        expect(getDay()).toHaveValue('')
        expect(onKeyDownCapture).toHaveBeenCalledOnce()
        expect(onKeyUpCapture).toHaveBeenCalledOnce()
        expect(onInput).toHaveBeenCalledOnce()
        expect(onChange).toHaveBeenCalledOnce()
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <Day/>
          )

          getDay().focus()
          rerender(
            <Day busy/>
          )

          expect(getDay()).toHaveAttribute('aria-disabled', 'true')
          expect(getDay()).toBeEnabled()
          expect(getDay()).toHaveFocus()
        })

        it('should refuse a press', async () => {
          const onMouseDown = vi.fn()
          const onClick = vi.fn()

          render(
            <Day
              busy
              onMouseDown={onMouseDown}
              onClick={onClick}
            />
          )
          await pressCalendar()

          expect(getDay().matches(':open')).toBe(false)
          expect(onMouseDown).not.toHaveBeenCalled()
          expect(onClick).not.toHaveBeenCalled()
        })

        it('should refuse the keys that change it or open its calendar', async () => {
          const onKeyDown = vi.fn()

          render(
            <Day
              defaultValue={DAY}
              busy
              onKeyDown={onKeyDown}
            />
          )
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

          render(
            <Day
              busy
              onKeyUp={onKeyUp}
            />
          )

          expect(fireEvent.keyUp(getDay(), {
            key: ' '
          })).toBe(false)
          expect(onKeyUp).not.toHaveBeenCalled()
        })

        it('should let focus go by Tab', async () => {
          const onKeyDown = vi.fn()

          render(
            <Day
              busy
              onKeyDown={onKeyDown}
            />
          )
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

          render(
            <form
              onInput={onInput}
              onChange={onChange}
            >
              <Day
                busy
                onInput={onInput}
                onChange={onChange}
              />
            </form>
          )
          fireEvent.input(getDay(), {
            target: {
              value: DAY
            }
          })
          fireEvent.change(getDay())

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a controlled field back', () => {
          const { rerender } = render(
            <ControlledDay busy/>
          )

          fireEvent.change(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })

          expect(getDay()).toHaveValue(DAY)

          rerender(
            <ControlledDay/>
          )
          fireEvent.change(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })

          expect(getDay()).toHaveValue(ANOTHER_DAY)
        })

        it('should not be busy when disabled', () => {
          render(
            <Day
              busy
              disabled
            />
          )

          expect(getDay()).toBeDisabled()
          expect(getDay()).not.toHaveAttribute('aria-disabled')
        })
      })

      describe('on an iPhone', () => {
        // Reset of its calendar puts back what the attribute holds, past React
        const pressReset = () => {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(getDay(), getDay().defaultValue)
          fireEvent(getDay(), new Event('input', {
            bubbles: true
          }))
        }

        beforeEach(() => {
          vi.spyOn(CSS, 'supports').mockReturnValue(true)
        })

        afterEach(() => {
          vi.restoreAllMocks()
        })

        it('should be emptied by Reset when controlled', async () => {
          render(
            <ControlledDay/>
          )
          getDay().focus()

          expect(getDay()).toHaveValue(DAY)

          pressReset()

          expect(getDay()).toHaveValue('')

          fireEvent.change(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })
          // React has written the new value to the attribute too
          await expect.poll(getDay).not.toHaveAttribute('value')
          pressReset()

          expect(getDay()).toHaveValue('')
        })

        it('should hold its value through the reset of the form once focus has left it', () => {
          render(
            <form aria-label='Report'>
              <ControlledDay/>
            </form>
          )
          getDay().focus()
          fireEvent.change(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })
          getDay().blur()
          screen.getByRole<HTMLFormElement>('form').reset()

          expect(getDay()).toHaveValue(ANOTHER_DAY)
        })

        it('should go back to its default by Reset when not controlled', () => {
          render(
            <Day defaultValue={DAY}/>
          )
          getDay().focus()
          fireEvent.change(getDay(), {
            target: {
              value: ANOTHER_DAY
            }
          })
          pressReset()

          expect(getDay()).toHaveValue(DAY)
        })
      })
    })
  })
})
