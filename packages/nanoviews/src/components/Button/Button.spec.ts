import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  createEvent,
  fireEvent,
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  a,
  div,
  form,
  input,
  show_
} from 'nanoviews'
import { Button } from './Button.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Button', () => {
      it('should render a button that submits no form', () => {
        render(Button()('Save'))

        expect(screen.getByRole('button', {
          name: 'Save'
        })).toHaveAttribute('type', 'button')
      })

      it('should submit no form when type is undefined', () => {
        render(Button({
          type: undefined
        })(
          'Save'
        ))

        expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
      })

      it('should take type', () => {
        render(Button({
          type: 'submit'
        })(
          'Save'
        ))

        expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
      })

      it('should render the element given in as', () => {
        render(Button({
          as: a,
          href: '#docs'
        })(
          'Docs'
        ))

        const link = screen.getByRole('link', {
          name: 'Docs'
        })

        expect(link).toHaveAttribute('href', '#docs')
        expect(link).not.toHaveAttribute('type')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(Button({
          class: 'custom'
        })(
          'Save'
        ))

        expect(getComputedStyle(screen.getByRole('button'))).toMatchObject({
          cursor: 'help',
          display: 'inline-flex'
        })

        style.remove()
      })

      it('should render start and end around the words', () => {
        render(Button({
          start: '1',
          end: '3'
        })(
          '2'
        ))

        const button = screen.getByRole('button')

        expect(button).toHaveTextContent('123')
        expect(button.querySelector('[data-part=start]')).toHaveTextContent('1')
        expect(button.querySelector('[data-part=end]')).toHaveTextContent('3')
      })

      it('should render no slots without start and end', () => {
        render(Button()('Save'))

        expect(screen.getByRole('button').children).toHaveLength(0)
      })

      it('should give no room to a slot that holds nothing', () => {
        const $shown = signal(false)

        render(Button({
          start: show_($shown, () => '1')
        })(
          'Save'
        ))

        const slot = screen.getByRole('button').querySelector('[data-part=start]')

        expect(slot).not.toBeVisible()

        $shown(true)

        expect(slot).toBeVisible()
      })

      it('should call the handlers when not busy', () => {
        const onClick = vi.fn()
        const onClickCapture = vi.fn()

        render(Button({
          onClick,
          onClickCapture
        })(
          'Save'
        ))
        fireEvent.click(screen.getByRole('button'))

        expect(onClick).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(Button({
            busy: $busy
          })(
            'Save'
          ))

          const button = screen.getByRole('button')

          button.focus()

          expect(button).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(button).toHaveAttribute('aria-disabled', 'true')
          expect(button).toBeEnabled()
          expect(button).toHaveFocus()
        })

        it('should refuse a click', () => {
          const onClick = vi.fn()
          const onClickCapture = vi.fn()
          const onParentClick = vi.fn()

          render(() => (
            div({
              onClick: onParentClick
            })(
              Button({
                busy: true,
                onClick,
                onClickCapture
              })(
                'Save'
              )
            )
          ))
          fireEvent.click(screen.getByRole('button'))

          expect(onClick).not.toHaveBeenCalled()
          expect(onClickCapture).not.toHaveBeenCalled()
          expect(onParentClick).not.toHaveBeenCalled()
        })

        it('should take no focus from a press', async () => {
          const $busy = signal(true)

          render(() => (
            div()(
              input({
                'aria-label': 'Name'
              }),
              Button({
                busy: $busy
              })(
                'Save'
              )
            )
          ))

          const button = screen.getByRole('button')
          const field = screen.getByRole('textbox')

          field.focus()
          await userEvent.click(button, {
            force: true
          })

          expect(field).toHaveFocus()

          $busy(false)
          await userEvent.click(button)

          expect(button).toHaveFocus()
        })

        it('should refuse the implicit submit of a form', async () => {
          const onSubmit = vi.fn((event: { preventDefault(): void }) => event.preventDefault())
          const $busy = signal(true)

          render(() => (
            form({
              onSubmit
            })(
              input({
                'aria-label': 'Name'
              }),
              Button({
                type: 'submit',
                busy: $busy
              })(
                'Save'
              )
            )
          ))
          screen.getByRole('textbox').focus()
          await userEvent.keyboard('{Enter}')

          expect(onSubmit).not.toHaveBeenCalled()

          $busy(false)
          await userEvent.keyboard('{Enter}')

          expect(onSubmit).toHaveBeenCalledOnce()
        })

        it('should refuse a middle click', () => {
          render(Button({
            as: a,
            href: '#docs',
            busy: true
          })(
            'Docs'
          ))

          const link = screen.getByRole('link')
          const event = createEvent('auxclick', link, {
            bubbles: true,
            button: 1,
            cancelable: true
          })

          fireEvent(link, event)

          expect(event.defaultPrevented).toBe(true)
        })

        it('should not be busy when disabled', () => {
          render(Button({
            busy: true,
            disabled: true
          })(
            'Save'
          ))

          const button = screen.getByRole('button')

          expect(button).toBeDisabled()
          expect(button).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
