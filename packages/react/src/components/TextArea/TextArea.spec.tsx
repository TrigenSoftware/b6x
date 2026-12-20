import { useState } from 'react'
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
} from '@testing-library/react'
import { TextArea } from './TextArea.tsx'

describe('react', () => {
  describe('components', () => {
    describe('TextArea', () => {
      it('should render a text field of lines', () => {
        render(
          <TextArea
            aria-label='Note'
            rows={4}
          />
        )

        expect(screen.getByRole('textbox', {
          name: 'Note'
        })).toHaveAttribute('rows', '4')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(
          <TextArea
            className='custom'
            aria-label='Note'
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
          <TextArea
            aria-label='Note'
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
          <TextArea
            aria-label='Note'
            readOnly
          />
        )

        expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-disabled')
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <TextArea aria-label='Note'/>
          )
          const field = screen.getByRole('textbox')

          field.focus()
          rerender(
            <TextArea
              aria-label='Note'
              busy
            />
          )

          expect(field).toHaveAttribute('aria-disabled', 'true')
          expect(field).toBeEnabled()
          expect(field).toHaveFocus()
        })

        it('should refuse typing', async () => {
          render(
            <TextArea
              aria-label='Note'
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
              <TextArea
                aria-label='Note'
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
              <TextArea
                aria-label='Note'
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
            <TextArea
              aria-label='Note'
              readOnly
              busy
            />
          )

          rerender(
            <TextArea
              aria-label='Note'
              readOnly
              busy={false}
            />
          )

          expect(screen.getByRole('textbox')).toHaveAttribute('readonly')
        })

        it('should not be busy when disabled', () => {
          render(
            <TextArea
              aria-label='Note'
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
