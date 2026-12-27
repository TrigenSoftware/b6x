import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import type { FocusEvent } from 'react'
import {
  act,
  fireEvent,
  render,
  screen
} from '@testing-library/react'
import { LIVE_REGION_DELAY } from '@b6x/common'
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
} from './PasswordGroup.tsx'

interface RenderOptions {
  group?: Partial<PasswordGroupProps>
  input?: PasswordInputProps
  toggle?: Partial<PasswordToggleProps>
}

function renderPassword({ group, input, toggle }: RenderOptions = {}) {
  return (
    <PasswordGroup
      shownLabel='Your password is visible'
      hiddenLabel='Your password is hidden'
      toggle={(
        <PasswordToggle
          showText='Show'
          hideText='Hide'
          showLabel='Show password'
          hideLabel='Hide password'
          {...toggle}
        />
      )}
      {...group}
    >
      <PasswordInput
        aria-label='Password'
        defaultValue='correct horse'
        {...input}
      />
    </PasswordGroup>
  )
}

describe('react', () => {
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
        act(() => {
          vi.advanceTimersByTime(LIVE_REGION_DELAY)
        })

        expect(screen.getByRole('status')).toBeEmptyDOMElement()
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
        render(
          <form
            aria-label='Sign in'
            onSubmit={event => event.preventDefault()}
          >
            {renderPassword()}
          </form>
        )

        const status = screen.getByRole('status')
        const toggle = screen.getByRole('button')

        await userEvent.click(toggle)
        await expect.poll(() => status.textContent).toBe('Your password is visible')
        fireEvent.submit(screen.getByRole('form'))

        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
        expect(toggle).toHaveAccessibleName('Show password')
        expect(status).toBeEmptyDOMElement()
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
        fireEvent.click(screen.getByRole('button'))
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

        render(
          <>
            {renderPassword({
              group: {
                onBlur
              }
            })}
            <button>Next</button>
          </>
        )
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

      it('should call `onBlur` of the input as focus leaves the group, by the toggle too', async () => {
        const onBlur = vi.fn((event: FocusEvent) => event.currentTarget)

        render(
          <>
            {renderPassword({
              input: {
                onBlur
              }
            })}
            <button>Next</button>
          </>
        )

        const input = screen.getByLabelText('Password')

        await userEvent.click(input)
        await userEvent.tab()

        expect(screen.getByRole('button', {
          name: 'Show password'
        })).toHaveFocus()
        expect(onBlur).not.toHaveBeenCalled()

        await userEvent.tab()

        expect(screen.getByRole('button', {
          name: 'Next'
        })).toHaveFocus()
        // Libraries of forms read the field from it
        expect(onBlur).toHaveBeenCalledOnce()
        expect(onBlur).toHaveReturnedWith(input)

        await userEvent.click(input)
        await userEvent.click(screen.getByText('Next'))

        expect(onBlur).toHaveBeenCalledTimes(2)
      })

      it('should be as invalid as the input says itself, and then as the group is', () => {
        const { rerender } = render(renderPassword({
          group: {
            'aria-invalid': true
          },
          input: {
            'aria-invalid': false
          }
        }))
        const input = screen.getByLabelText('Password')

        expect(input).toHaveAttribute('aria-invalid', 'false')

        rerender(renderPassword({
          group: {
            'aria-invalid': true
          }
        }))

        expect(input).toHaveAttribute('aria-invalid', 'true')
      })

      it('should not take what is of the input alone', () => {
        expectTypeOf<PasswordGroupProps['value']>().toEqualTypeOf<undefined>()
        expectTypeOf<PasswordGroupProps['name']>().toEqualTypeOf<undefined>()
      })

      it('should not be a label, as it holds a button', () => {
        expectTypeOf<PasswordGroupProps>().not.toHaveProperty('as')
      })

      it('should refuse the press and the text while busy', async () => {
        const onChange = vi.fn()

        render(renderPassword({
          group: {
            busy: true
          },
          input: {
            onChange
          }
        }))

        const control = screen.getByLabelText('Password')
        const toggle = screen.getByRole('button')

        await userEvent.click(toggle, {
          force: true
        })
        control.focus()
        await userEvent.keyboard('x')

        expect(control).toHaveAttribute('type', 'password')
        expect(control).toHaveAttribute('aria-disabled', 'true')
        expect(control).toHaveValue('correct horse')
        expect(onChange).not.toHaveBeenCalled()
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
            className: 'group',
            start: 'key'
          },
          input: {
            ref: inputRef,
            className: 'input',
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
          <div
            style={{
              marginInline: 8,
              blockSize: 100,
              overflow: 'auto'
            }}
          >
            <div
              style={{
                blockSize: 3000
              }}
            />
            {renderPassword()}
          </div>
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
        render(
          <Form busy>
            <FormField
              id='password'
              invalid
            >
              <FormLabel>Password</FormLabel>
              <FormControl
                as={PasswordGroup}
                shownLabel='Your password is visible'
                hiddenLabel='Your password is hidden'
                toggle={(
                  <PasswordToggle
                    showText='Show'
                    hideText='Hide'
                    showLabel='Show password'
                    hideLabel='Hide password'
                  />
                )}
              >
                <PasswordInput/>
              </FormControl>
              <FormHint>8 characters at least</FormHint>
              <FormMessage>Too short</FormMessage>
            </FormField>
          </Form>
        )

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
