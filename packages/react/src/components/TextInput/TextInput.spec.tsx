import { useState } from 'react'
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
  type TextInputProps,
  TextInput
} from './TextInput.tsx'

describe('react', () => {
  describe('components', () => {
    describe('TextInput', () => {
      it('should render a text field', () => {
        render(
          <TextInput aria-label='Name'/>
        )

        expect(screen.getByRole('textbox', {
          name: 'Name'
        })).toHaveAttribute('type', 'text')
      })

      it('should take type', () => {
        render(
          <TextInput
            aria-label='Email'
            type='email'
          />
        )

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
        render(
          <TextInput
            className='custom'
            aria-label='Name'
            busy
          />
        )

        expect(getComputedStyle(screen.getByRole('textbox')).cursor).toBe('help')

        style.remove()
      })

      it('should call the handlers when not busy', async () => {
        const onInput = vi.fn()
        const onChange = vi.fn()

        render(
          <TextInput
            aria-label='Name'
            onInput={onInput}
            onChange={onChange}
          />
        )
        screen.getByRole('textbox').focus()
        await userEvent.keyboard('a')

        expect(screen.getByRole('textbox')).toHaveValue('a')
        expect(onInput).toHaveBeenCalledOnce()
        expect(onChange).toHaveBeenCalledOnce()
      })

      it('should be read-only without being busy', () => {
        render(
          <TextInput
            aria-label='Name'
            readOnly
          />
        )

        expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-disabled')
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <TextInput aria-label='Name'/>
          )
          const field = screen.getByRole('textbox')

          field.focus()
          rerender(
            <TextInput
              aria-label='Name'
              busy
            />
          )

          expect(field).toHaveAttribute('aria-disabled', 'true')
          expect(field).toBeEnabled()
          expect(field).toHaveFocus()
        })

        it('should refuse typing', async () => {
          render(
            <TextInput
              aria-label='Name'
              defaultValue='b6x'
              busy
            />
          )
          screen.getByRole('textbox').focus()
          await userEvent.keyboard('a')

          expect(screen.getByRole('textbox')).toHaveValue('b6x')
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(
            <form
              onInput={onInput}
              onChange={onChange}
            >
              <TextInput
                aria-label='Name'
                busy
                onInput={onInput}
                onChange={onChange}
              />
            </form>
          )
          fireEvent.input(screen.getByRole('textbox'), {
            target: {
              value: 'autofill'
            }
          })

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a controlled field back', () => {
          const Field = ({ busy }: { busy: boolean }) => {
            const [value, setValue] = useState('b6x')

            return (
              <TextInput
                aria-label='Name'
                value={value}
                busy={busy}
                onChange={event => setValue(event.target.value)}
              />
            )
          }
          const { rerender } = render(
            <Field busy/>
          )
          const field = screen.getByRole('textbox')

          fireEvent.input(field, {
            target: {
              value: 'autofill'
            }
          })

          expect(field).toHaveValue('b6x')

          rerender(
            <Field busy={false}/>
          )
          fireEvent.input(field, {
            target: {
              value: 'autofill'
            }
          })

          expect(field).toHaveValue('autofill')
        })

        it('should stay read-only when busy ends', () => {
          const { rerender } = render(
            <TextInput
              aria-label='Name'
              readOnly
              busy
            />
          )

          rerender(
            <TextInput
              aria-label='Name'
              readOnly
              busy={false}
            />
          )

          expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        })

        it('should not be busy when disabled', () => {
          render(
            <TextInput
              aria-label='Name'
              busy
              disabled
            />
          )

          const field = screen.getByRole('textbox')

          expect(field).toBeDisabled()
          expect(field).not.toHaveAttribute('aria-disabled')
          expect(field).not.toHaveAttribute('readonly')
        })
      })
    })
  })
})
