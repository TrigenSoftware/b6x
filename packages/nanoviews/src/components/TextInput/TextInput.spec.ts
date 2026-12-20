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
import { form } from 'nanoviews'
import {
  type TextInputProps,
  TextInput
} from './TextInput.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('TextInput', () => {
      it('should render a text field', () => {
        render(TextInput({
          'aria-label': 'Name'
        }))

        expect(screen.getByRole('textbox', {
          name: 'Name'
        })).toHaveAttribute('type', 'text')
      })

      it('should take type', () => {
        render(TextInput({
          'aria-label': 'Email',
          type: 'email'
        }))

        expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')
      })

      it('should take no type that a busy field cannot hold', () => {
        expectTypeOf<'number'>().toExtend<TextInputProps['type']>()
        expectTypeOf<'date'>().not.toExtend<TextInputProps['type']>()
        expectTypeOf<'checkbox'>().not.toExtend<TextInputProps['type']>()
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(TextInput({
          class: 'custom',
          'aria-label': 'Name',
          busy: true
        }))

        expect(getComputedStyle(screen.getByRole('textbox')).cursor).toBe('help')

        style.remove()
      })

      it('should call the handlers when not busy', async () => {
        const $value = signal('')
        const onInput = vi.fn()
        const onInputCapture = vi.fn()

        render(TextInput({
          'aria-label': 'Name',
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
        render(TextInput({
          'aria-label': 'Name',
          readOnly: true
        }))

        expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-disabled')
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(TextInput({
            'aria-label': 'Name',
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
          render(TextInput({
            'aria-label': 'Name',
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
              TextInput({
                'aria-label': 'Name',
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

          render(TextInput({
            'aria-label': 'Name',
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

        it('should put an empty value back when the signal holds none', () => {
          render(TextInput({
            'aria-label': 'Name',
            value: signal<string | undefined>(undefined),
            busy: true
          }))

          const field = screen.getByRole('textbox')

          fireEvent.input(field, {
            target: {
              value: 'autofill'
            }
          })

          expect(field).toHaveValue('')
        })

        it('should stay read-only when busy ends', () => {
          const $busy = signal(true)

          render(TextInput({
            'aria-label': 'Name',
            readOnly: true,
            busy: $busy
          }))
          $busy(false)

          expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        })

        it('should not be busy when disabled', () => {
          render(TextInput({
            'aria-label': 'Name',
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
