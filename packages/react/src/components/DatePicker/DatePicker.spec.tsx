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
  render,
  screen
} from '@testing-library/react'
import {
  Form,
  FormControl,
  FormField,
  FormLabel
} from '../Form/index.ts'
import {
  type DatePickerProps,
  DatePicker
} from './DatePicker.tsx'

const DAY = '2026-10-31'

function Day({ value: initialValue = DAY, onChange, ...props }: Omit<DatePickerProps, 'children'>) {
  const [value, setValue] = useState(initialValue)

  return (
    <DatePicker
      aria-label='Day'
      {...props}
      value={value}
      onChange={(event) => {
        onChange?.(event)
        setValue(event.target.value)
      }}
    >
      <time dateTime={value as string}>
        {value === DAY ? 'Today' : value}
      </time>
    </DatePicker>
  )
}

function getDay() {
  return screen.getByLabelText<HTMLInputElement>('Day')
}

describe('react', () => {
  describe('components', () => {
    describe('DatePicker', () => {
      it('should render its words, and the field of the day over them', () => {
        render(
          <Day/>
        )

        const { left, width, height } = getDay().getBoundingClientRect()
        const words = screen.getByText('Today').getBoundingClientRect()

        expect(getDay()).toHaveValue(DAY)
        expect([left, width, height]).toEqual([words.left, words.width, words.height])
        expect(document.elementFromPoint(left + width / 2, words.top + height / 2)).toBe(getDay())
      })

      it('should lie over its words whatever the application writes for the fields of its blocks', () => {
        const style = document.createElement('style')

        style.textContent = '.card input { position: relative; opacity: 1; margin: 8px; border: 1px solid; padding: 8px; block-size: 20px; max-inline-size: 20px; min-block-size: 80px }'
        document.head.append(style)
        render(
          <div className='card'>
            <Day/>
          </div>
        )

        const { left, top, width, height } = getDay().getBoundingClientRect()
        const whole = screen.getByText('Today').parentElement!.getBoundingClientRect()

        expect([left, top, width, height]).toEqual([whole.left, whole.top, whole.width, whole.height])
        expect(getComputedStyle(getDay()).opacity).toBe('0')

        style.remove()
      })

      it('should take no type, as it is for a day alone', () => {
        expectTypeOf<DatePickerProps>().not.toHaveProperty('type')
      })

      it('should give the class to the whole, and the rest to the field', () => {
        const ref = createRef<HTMLInputElement>()

        render(
          <Day
            ref={ref}
            className='day'
            name='day'
          />
        )

        expect(ref.current).toBe(getDay())
        expect(getDay()).toHaveAttribute('name', 'day')
        expect(getDay()).not.toHaveClass('day')
        expect(screen.getByText('Today').parentElement).toHaveClass('day')
      })

      it('should hide its words too when it is hidden', () => {
        render(
          <Day hidden/>
        )

        expect(screen.getByText('Today')).not.toBeVisible()
      })

      it('should move its words too when its style moves it', () => {
        render(
          <Day
            style={{
              marginTop: 40
            }}
          />
        )

        const { left, top, width, height } = getDay().getBoundingClientRect()
        const root = screen.getByText('Today').parentElement!
        const whole = root.getBoundingClientRect()

        expect(getComputedStyle(root).marginTop).toBe('40px')
        expect([left, top, width, height]).toEqual([whole.left, whole.top, whole.width, whole.height])
      })

      it('should open the calendar by a press', async () => {
        const onClick = vi.fn()

        render(
          <Day onClick={onClick}/>
        )
        await userEvent.click(screen.getByText('Today'), {
          force: true
        })

        expect(getDay().matches(':open')).toBe(true)
        expect(onClick).toHaveBeenCalledOnce()
      })

      it('should move the day by the arrows', async () => {
        const onKeyDown = vi.fn()
        const onChange = vi.fn()

        render(
          <Day
            onKeyDown={onKeyDown}
            onChange={onChange}
          />
        )
        getDay().focus()
        await userEvent.keyboard('{ArrowUp}')

        expect(getDay()).toHaveValue('2026-10-24')
        expect(screen.getByText('2026-10-24')).toBeInTheDocument()
        expect(onKeyDown).toHaveBeenCalledOnce()
        expect(onChange).toHaveBeenCalledOnce()
      })

      it('should neither open nor move when its handlers prevent that', async () => {
        render(
          <Day
            onClick={event => event.preventDefault()}
            onKeyDown={event => event.preventDefault()}
          />
        )
        await userEvent.click(getDay())
        await userEvent.keyboard('{ArrowUp}{Enter}')

        expect(getDay().matches(':open')).toBe(false)
        expect(getDay()).toHaveValue(DAY)
      })

      it('should be one stop of Tab', async () => {
        render(
          <>
            <button>Before</button>
            <Day/>
            <button>After</button>
          </>
        )
        screen.getByText('Before').focus()
        await userEvent.keyboard('{Tab}')

        expect(getDay()).toHaveFocus()

        await userEvent.keyboard('{Tab}')

        expect(screen.getByText('After')).toHaveFocus()

        await userEvent.keyboard('{Shift>}{Tab}')

        expect(getDay()).toHaveFocus()
      })

      it('should show the ring of its focus round the whole', () => {
        render(
          <Day/>
        )

        const root = screen.getByText('Today').parentElement!

        expect(getComputedStyle(root).outlineStyle).toBe('none')

        getDay().focus()

        expect(getComputedStyle(root).outlineStyle).toBe('auto')
      })

      it('should be a control of a form', async () => {
        render(
          <Form busy>
            <FormField
              id='day'
              invalid
            >
              <FormLabel>When</FormLabel>
              <FormControl
                as={DatePicker}
                defaultValue={DAY}
              >
                Today
              </FormControl>
            </FormField>
          </Form>
        )

        const field = screen.getByLabelText('When')

        expect(field).toHaveAttribute('aria-disabled', 'true')
        expect(field).toHaveAttribute('aria-invalid', 'true')
        await userEvent.click(field, {
          force: true
        })
        expect(field.matches(':open')).toBe(false)
      })

      it('should neither open nor move while busy', async () => {
        render(
          <Day busy/>
        )
        await userEvent.click(getDay(), {
          force: true
        })

        expect(getDay().matches(':open')).toBe(false)
        expect(getComputedStyle(getDay()).cursor).toBe('progress')

        getDay().focus()
        await userEvent.keyboard('{ArrowUp}{ArrowRight}{Enter}')

        expect(getDay().matches(':open')).toBe(false)
        expect(getDay()).toHaveValue(DAY)
      })
    })
  })
})
