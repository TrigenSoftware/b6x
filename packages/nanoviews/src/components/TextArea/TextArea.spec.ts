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
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import { form } from 'nanoviews'
import { TextArea } from './TextArea.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('TextArea', () => {
      it('should render a text field of lines', () => {
        render(TextArea({
          'aria-label': 'Note',
          rows: 4
        }))

        expect(screen.getByRole('textbox', {
          name: 'Note'
        })).toHaveAttribute('rows', '4')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(TextArea({
          class: 'custom',
          'aria-label': 'Note',
          busy: true
        }))

        expect(getComputedStyle(screen.getByRole('textbox')).cursor).toBe('help')

        style.remove()
      })

      it('should call the handlers when not busy', async () => {
        const $value = signal('')
        const onInput = vi.fn()
        const onInputCapture = vi.fn()

        render(TextArea({
          'aria-label': 'Note',
          value: $value,
          onInput,
          onInputCapture
        }))
        screen.getByRole('textbox').focus()
        await userEvent.keyboard('a')

        expect($value()).toBe('a')
        expect(onInput).toHaveBeenCalledOnce()
        expect(onInputCapture).toHaveBeenCalledOnce()
      })

      it('should be read-only without being busy', () => {
        render(TextArea({
          'aria-label': 'Note',
          readOnly: true
        }))

        expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-disabled')
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(TextArea({
            'aria-label': 'Note',
            busy: $busy
          }))

          const field = screen.getByRole('textbox')

          field.focus()

          expect(field).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(field).toHaveAttribute('aria-disabled', 'true')
          expect(field).toBeEnabled()
          expect(field).toHaveFocus()
        })

        it('should refuse typing', async () => {
          render(TextArea({
            'aria-label': 'Note',
            defaultValue: 'b6x',
            busy: true
          }))
          screen.getByRole('textbox').focus()
          await userEvent.keyboard('a')

          expect(screen.getByRole('textbox')).toHaveValue('b6x')
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(() => (
            form({
              onInput,
              onChange
            })(
              TextArea({
                'aria-label': 'Note',
                busy: true,
                onInput,
                onChange
              })
            )
          ))

          const field = screen.getByRole('textbox')

          fireEvent.input(field, {
            target: {
              value: 'autofill'
            }
          })
          fireEvent.change(field)

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a field bound to a signal back', () => {
          const $value = signal('b6x')
          const $busy = signal(true)

          render(TextArea({
            'aria-label': 'Note',
            value: $value,
            busy: $busy
          }))

          const field = screen.getByRole('textbox')

          fireEvent.input(field, {
            target: {
              value: 'autofill'
            }
          })

          expect(field).toHaveValue('b6x')
          expect($value()).toBe('b6x')

          $busy(false)
          fireEvent.input(field, {
            target: {
              value: 'autofill'
            }
          })

          expect(field).toHaveValue('autofill')
          expect($value()).toBe('autofill')
        })

        it('should stay read-only when busy ends', () => {
          const $busy = signal(true)

          render(TextArea({
            'aria-label': 'Note',
            readOnly: true,
            busy: $busy
          }))
          $busy(false)

          expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        })

        it('should not be busy when disabled', () => {
          render(TextArea({
            'aria-label': 'Note',
            busy: true,
            disabled: true
          }))

          const field = screen.getByRole('textbox')

          expect(field).toBeDisabled()
          expect(field).not.toHaveAttribute('aria-disabled')
          expect(field).not.toHaveAttribute('readonly')
        })
      })
    })
  })
})
