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
  Indeterminate,
  form,
  label
} from 'nanoviews'
import {
  type CheckboxProps,
  Checkbox
} from './Checkbox.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Checkbox', () => {
      it('should render a checkbox', () => {
        render(Checkbox({
          'aria-label': 'Accept',
          defaultChecked: true
        }))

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
        render(Checkbox({
          class: 'custom',
          'aria-label': 'Accept'
        }))

        expect(getComputedStyle(screen.getByRole('checkbox'))).toMatchObject({
          cursor: 'help',
          flexShrink: '0'
        })

        style.remove()
      })

      it('should call the handlers when not busy', () => {
        const $checked = signal(false)
        const onChange = vi.fn()
        const onClickCapture = vi.fn()

        render(Checkbox({
          'aria-label': 'Accept',
          checked: $checked,
          onChange,
          onClickCapture
        }))
        fireEvent.click(screen.getByRole('checkbox'))

        expect($checked()).toBe(true)
        expect(onChange).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      it('should give its element to ref', () => {
        const $ref = signal<HTMLInputElement | null>(null)
        const { unmount } = render(Checkbox({
          ref: $ref,
          'aria-label': 'Accept'
        }))

        expect($ref()).toBe(screen.getByRole('checkbox'))

        unmount()

        expect($ref()).toBeNull()
      })

      describe('indeterminate', () => {
        it('should be mixed', () => {
          const $checked = signal<boolean | typeof Indeterminate>(Indeterminate)

          render(Checkbox({
            'aria-label': 'All',
            checked: $checked
          }))

          expect(screen.getByRole('checkbox')).toBePartiallyChecked()

          $checked(false)

          expect(screen.getByRole('checkbox')).not.toBePartiallyChecked()
        })

        it('should be ticked by a press, ticked before it was mixed too', () => {
          const $checked = signal<boolean | typeof Indeterminate>(true)

          render(Checkbox({
            'aria-label': 'All',
            checked: $checked
          }))
          $checked(Indeterminate)
          fireEvent.click(screen.getByRole('checkbox'))

          expect($checked()).toBe(true)
        })
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(Checkbox({
            'aria-label': 'Accept',
            busy: $busy
          }))

          const checkbox = screen.getByRole('checkbox')

          checkbox.focus()

          expect(checkbox).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(checkbox).toHaveAttribute('aria-disabled', 'true')
          expect(checkbox).toBeEnabled()
          expect(checkbox).toHaveFocus()
        })

        it('should refuse a click, Space and a click on its label', async () => {
          const $checked = signal(false)
          const onChange = vi.fn()
          const onClick = vi.fn()
          const onClickCapture = vi.fn()

          render(() => (
            form({
              onChange
            })(
              label({
                for: 'accept'
              })(
                Checkbox({
                  id: 'accept',
                  checked: $checked,
                  busy: true,
                  onChange,
                  onClick,
                  onClickCapture
                }),
                'Accept'
              )
            )
          ))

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
          expect($checked()).toBe(false)
          expect(onChange).not.toHaveBeenCalled()
          expect(onClick).not.toHaveBeenCalled()
          expect(onClickCapture).not.toHaveBeenCalled()
        })

        it('should stay mixed', () => {
          const $checked = signal<boolean | typeof Indeterminate>(Indeterminate)

          render(Checkbox({
            'aria-label': 'All',
            checked: $checked,
            busy: true
          }))
          fireEvent.click(screen.getByRole('checkbox'))

          expect(screen.getByRole('checkbox')).toBePartiallyChecked()
          expect($checked()).toBe(Indeterminate)
        })

        it('should not be busy when disabled', () => {
          render(Checkbox({
            'aria-label': 'Accept',
            busy: true,
            disabled: true
          }))

          const checkbox = screen.getByRole('checkbox')

          expect(checkbox).toBeDisabled()
          expect(checkbox).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
