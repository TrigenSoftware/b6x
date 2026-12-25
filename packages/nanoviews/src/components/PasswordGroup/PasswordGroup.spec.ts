import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { LIVE_REGION_DELAY } from '@b6x/common'
import { signal } from 'nanoviews/store'
import {
  button,
  div,
  form,
  fragment
} from 'nanoviews'
import {
  Form,
  FormControl,
  FormField,
  FormHint,
  FormLabel,
  FormMessage
} from '../Form/index.ts'
import {
  type PasswordInputProps,
  type PasswordGroupProps,
  type PasswordToggleProps,
  PasswordGroup,
  PasswordInput,
  PasswordToggle
} from './PasswordGroup.ts'

interface RenderOptions {
  group?: Partial<PasswordGroupProps>
  input?: PasswordInputProps
  toggle?: Partial<PasswordToggleProps>
}

function renderPassword({ group, input, toggle }: RenderOptions = {}) {
  return (
    PasswordGroup({
      shownLabel: 'Your password is visible',
      hiddenLabel: 'Your password is hidden',
      toggle: PasswordToggle({
        showText: 'Show',
        hideText: 'Hide',
        showLabel: 'Show password',
        hideLabel: 'Hide password',
        ...toggle
      }),
      ...group
    })(
      PasswordInput({
        'aria-label': 'Password',
        defaultValue: 'correct horse',
        ...input
      })
    )
  )
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('PasswordGroup', () => {
      afterEach(() => {
        vi.useRealTimers()
      })

      it('should show and hide the password', async () => {
        render(renderPassword())

        const control = screen.getByLabelText('Password')
        const toggle = screen.getByRole('button', {
          name: 'Show password'
        })

        expect(control).toHaveAttribute('type', 'password')
        expect(toggle).toHaveTextContent('Show')

        await userEvent.click(toggle)

        expect(control).toHaveAttribute('type', 'text')
        expect(toggle).toHaveAccessibleName('Hide password')
        expect(toggle).toHaveTextContent('Hide')

        await userEvent.click(toggle)

        expect(control).toHaveAttribute('type', 'password')
        expect(toggle).toHaveAccessibleName('Show password')
      })

      it('should announce nothing until a press', () => {
        vi.useFakeTimers()
        render(renderPassword())
        vi.advanceTimersByTime(LIVE_REGION_DELAY)

        expect(screen.getByRole('status')).toHaveTextContent('')
      })

      it('should announce each press', async () => {
        render(renderPassword())

        const status = screen.getByRole('status')

        await userEvent.click(screen.getByRole('button'))

        await expect.poll(() => status.textContent).toBe('Your password is visible')

        await userEvent.click(screen.getByRole('button'))

        expect(status).toHaveTextContent('Your password is hidden')
      })

      it('should hide the password as its form is submitted', async () => {
        render(form({
          'aria-label': 'Sign in',
          onSubmit: event => event.preventDefault()
        })(
          renderPassword()
        ))

        const status = screen.getByRole('status')
        const toggle = screen.getByRole('button')

        await userEvent.click(toggle)
        await expect.poll(() => status.textContent).toBe('Your password is visible')
        screen.getByRole<HTMLFormElement>('form').requestSubmit()

        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
        expect(toggle).toHaveAccessibleName('Show password')
        expect(status).toHaveTextContent('')
      })

      it('should leave focus and the caret in the input on a press of the toggle', async () => {
        render(renderPassword())

        const control = screen.getByLabelText<HTMLInputElement>('Password')

        await userEvent.click(control)
        control.setSelectionRange(3, 5)
        await userEvent.click(screen.getByRole('button'))

        expect(control).toHaveFocus()
        expect([control.selectionStart, control.selectionEnd]).toEqual([3, 5])
      })

      it('should put back the caret that a browser loses as the password is shown', async () => {
        render(renderPassword())

        const control = screen.getByLabelText<HTMLInputElement>('Password')

        control.setSelectionRange(3, 5)
        screen.getByRole('button').click()
        control.setSelectionRange(0, 0)

        await expect.poll(() => [control.selectionStart, control.selectionEnd]).toEqual([3, 5])
      })

      it('should call the handler of the toggle', async () => {
        const onClick = vi.fn()

        render(renderPassword({
          toggle: {
            onClick
          }
        }))
        await userEvent.click(screen.getByRole('button'))

        expect(onClick).toHaveBeenCalledOnce()
        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
      })

      it('should keep the password hidden when the handler of the toggle prevents that', async () => {
        render(renderPassword({
          toggle: {
            onClick: event => event.preventDefault()
          }
        }))
        await userEvent.click(screen.getByRole('button'))

        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
      })

      it('should call `onBlur` as focus leaves the input and the toggle both', async () => {
        const onBlur = vi.fn()

        render(fragment(
          renderPassword({
            group: {
              onBlur
            }
          }),
          button()('Next')
        ))
        await userEvent.click(screen.getByLabelText('Password'))
        await userEvent.tab()

        expect(screen.getByRole('button', {
          name: 'Show password'
        })).toHaveFocus()
        expect(onBlur).not.toHaveBeenCalled()

        await userEvent.tab()

        expect(screen.getByRole('button', {
          name: 'Next'
        })).toHaveFocus()
        expect(onBlur).toHaveBeenCalledOnce()
      })

      it('should refuse the press and the text while busy', async () => {
        const $busy = signal(false)
        const $value = signal('correct horse')

        render(renderPassword({
          group: {
            busy: $busy
          },
          input: {
            defaultValue: undefined,
            value: $value
          }
        }))
        $busy(true)

        const control = screen.getByLabelText('Password')
        const toggle = screen.getByRole('button')

        await userEvent.click(toggle, {
          force: true
        })
        control.focus()
        await userEvent.keyboard('x')

        expect(control).toHaveAttribute('type', 'password')
        expect(control).toHaveAttribute('aria-disabled', 'true')
        expect($value()).toBe('correct horse')
        expect(toggle).toHaveAttribute('aria-disabled', 'true')
      })

      it('should disable the input and the toggle', () => {
        render(renderPassword({
          group: {
            disabled: true
          }
        }))

        expect(screen.getByLabelText('Password')).toBeDisabled()
        expect(screen.getByRole('button')).toBeDisabled()
      })

      it('should give the group and the input their own props', () => {
        const groupRef = vi.fn()
        const inputRef = vi.fn()

        render(renderPassword({
          group: {
            ref: groupRef,
            class: 'group',
            start: 'key'
          },
          input: {
            ref: inputRef,
            class: 'input',
            name: 'password',
            autoComplete: 'current-password'
          }
        }))

        const control = screen.getByLabelText('Password')
        const group = control.parentElement

        expect(group).toHaveClass('group')
        expect(group).toHaveTextContent('key')
        expect(groupRef).toHaveBeenCalledWith(group)
        expect(control).toHaveClass('input')
        expect(control).toHaveAttribute('name', 'password')
        expect(control).toHaveAttribute('autocomplete', 'current-password')
        expect(inputRef).toHaveBeenCalledWith(control)
      })

      it('should not stretch the page around a scroller that it stands in', () => {
        // Off the edge of the page: what stands past that is not scrolled to
        render(
          div({
            style: {
              marginInline: '8px',
              blockSize: '100px',
              overflow: 'auto'
            }
          })(
            div({
              style: {
                blockSize: '3000px'
              }
            }),
            renderPassword()
          )
        )

        const { scrollHeight, clientHeight } = document.documentElement

        expect(scrollHeight).toBe(clientHeight)
      })

      it('should point the toggle at the input without an id', () => {
        render(renderPassword())

        const control = screen.getByLabelText('Password')

        expect(control.id).toBeTruthy()
        expect(screen.getByRole('button')).toHaveAttribute('aria-controls', control.id)
      })

      it('should keep a shown password from being checked and corrected', () => {
        render(renderPassword())

        const control = screen.getByLabelText('Password')

        expect(control).toHaveAttribute('spellcheck', 'false')
        expect(control).toHaveAttribute('autocapitalize', 'none')
        expect(control).toHaveAttribute('autocorrect', 'off')
      })

      it('should hand what a form gives it to its parts', () => {
        render(Form({
          busy: true
        })(
          FormField({
            id: 'password',
            invalid: true
          })(
            FormLabel()('Password'),
            FormControl({
              as: PasswordGroup,
              shownLabel: 'Your password is visible',
              hiddenLabel: 'Your password is hidden',
              toggle: PasswordToggle({
                showText: 'Show',
                hideText: 'Hide',
                showLabel: 'Show password',
                hideLabel: 'Hide password'
              })
            })(
              PasswordInput()
            ),
            FormHint()('8 characters at least'),
            FormMessage()('Too short')
          )
        ))

        const control = screen.getByLabelText('Password', {
          selector: 'input'
        })
        const toggle = screen.getByRole('button')

        expect(control.id).toBe('password')
        expect(control).toHaveAccessibleDescription('8 characters at least Too short')
        expect(control).toBeInvalid()
        expect(control).toHaveAttribute('aria-disabled', 'true')
        expect(control.parentElement).not.toHaveAttribute('id')
        expect(control.parentElement).not.toHaveAttribute('aria-invalid')
        expect(control.parentElement).not.toHaveAttribute('aria-describedby')
        expect(toggle).toHaveAttribute('aria-controls', 'password')
        expect(toggle).toHaveAttribute('aria-disabled', 'true')
        expect(toggle).not.toHaveAttribute('aria-invalid')
      })
    })
  })
})
