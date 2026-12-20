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
import {
  type CheckboxProps,
  Checkbox,
  Indeterminate
} from './Checkbox.tsx'

describe('react', () => {
  describe('components', () => {
    describe('Checkbox', () => {
      it('should render a checkbox', () => {
        render(
          <Checkbox
            aria-label='Accept'
            defaultChecked
          />
        )

        expect(screen.getByRole('checkbox', {
          name: 'Accept'
        })).toBeChecked()
      })

      it('should take no attribute that does nothing on a checkbox', () => {
        expectTypeOf<CheckboxProps>().not.toHaveProperty('type')
        expectTypeOf<CheckboxProps>().not.toHaveProperty('readOnly')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(
          <Checkbox
            className='custom'
            aria-label='Accept'
          />
        )

        expect(getComputedStyle(screen.getByRole('checkbox'))).toMatchObject({
          cursor: 'help',
          flexShrink: '0'
        })

        style.remove()
      })

      it('should call the handlers when not busy', () => {
        const onChange = vi.fn()
        const onClickCapture = vi.fn()

        render(
          <Checkbox
            aria-label='Accept'
            onChange={onChange}
            onClickCapture={onClickCapture}
          />
        )
        fireEvent.click(screen.getByRole('checkbox'))

        expect(screen.getByRole('checkbox')).toBeChecked()
        expect(onChange).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      it('should give its element to ref', () => {
        const ref = createRef<HTMLInputElement>()
        const { unmount } = render(
          <Checkbox
            ref={ref}
            aria-label='Accept'
          />
        )

        expect(ref.current).toBe(screen.getByRole('checkbox'))

        unmount()

        expect(ref.current).toBeNull()
      })

      describe('Indeterminate', () => {
        it('should be mixed', () => {
          const { rerender } = render(
            <Checkbox
              aria-label='All'
              checked={Indeterminate}
              onChange={vi.fn()}
            />
          )

          expect(screen.getByRole('checkbox')).toBePartiallyChecked()

          rerender(
            <Checkbox
              aria-label='All'
              checked={false}
              onChange={vi.fn()}
            />
          )

          expect(screen.getByRole('checkbox')).not.toBePartiallyChecked()
        })

        it('should be ticked by a press', () => {
          const All = () => {
            const [checked, setChecked] = useState<CheckboxProps['checked']>(true)

            return (
              <>
                <Checkbox
                  aria-label='All'
                  checked={checked}
                  onChange={event => setChecked(event.target.checked)}
                />
                <button
                  type='button'
                  onClick={() => setChecked(Indeterminate)}
                >
                  Untick one
                </button>
              </>
            )
          }

          render(
            <All/>
          )
          fireEvent.click(screen.getByRole('button'))

          expect(screen.getByRole('checkbox')).toBePartiallyChecked()

          fireEvent.click(screen.getByRole('checkbox'))

          expect(screen.getByRole('checkbox')).not.toBePartiallyChecked()
          expect(screen.getByRole('checkbox')).toBeChecked()
        })

        it('should be mixed again after a press that leaves it so', () => {
          const Group = () => {
            const [, setPresses] = useState(0)

            return (
              <Checkbox
                aria-label='All'
                checked={Indeterminate}
                onChange={() => setPresses(presses => presses + 1)}
              />
            )
          }

          render(
            <Group/>
          )
          fireEvent.click(screen.getByRole('checkbox'))

          expect(screen.getByRole('checkbox')).toBePartiallyChecked()
        })
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <Checkbox aria-label='Accept'/>
          )
          const checkbox = screen.getByRole('checkbox')

          checkbox.focus()
          rerender(
            <Checkbox
              aria-label='Accept'
              busy
            />
          )

          expect(checkbox).toHaveAttribute('aria-disabled', 'true')
          expect(checkbox).toBeEnabled()
          expect(checkbox).toHaveFocus()
        })

        it('should refuse a click, Space and a click on its label', async () => {
          const onChange = vi.fn()
          const onClick = vi.fn()
          const onClickCapture = vi.fn()

          render(
            <form onChange={onChange}>
              <label htmlFor='accept'>
                <Checkbox
                  id='accept'
                  busy
                  onChange={onChange}
                  onClick={onClick}
                  onClickCapture={onClickCapture}
                />
                Accept
              </label>
            </form>
          )

          const checkbox = screen.getByRole('checkbox')

          await userEvent.click(checkbox, {
            force: true
          })

          expect(checkbox).not.toBeChecked()

          checkbox.focus()
          await userEvent.keyboard(' ')

          expect(checkbox).not.toBeChecked()

          await userEvent.click(screen.getByText('Accept'), {
            force: true
          })

          expect(checkbox).not.toBeChecked()
          expect(onChange).not.toHaveBeenCalled()
          expect(onClick).not.toHaveBeenCalled()
          expect(onClickCapture).not.toHaveBeenCalled()
        })

        it('should stay mixed', () => {
          render(
            <Checkbox
              aria-label='All'
              checked={Indeterminate}
              busy
              onChange={vi.fn()}
            />
          )
          fireEvent.click(screen.getByRole('checkbox'))

          expect(screen.getByRole('checkbox')).toBePartiallyChecked()
        })

        it('should not be busy when disabled', () => {
          render(
            <Checkbox
              aria-label='Accept'
              busy
              disabled
            />
          )

          const checkbox = screen.getByRole('checkbox')

          expect(checkbox).toBeDisabled()
          expect(checkbox).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
