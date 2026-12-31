import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  type ReactNode,
  useState
} from 'react'
import { renderToString } from 'react-dom/server'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor
} from '@testing-library/react'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import { Checkbox } from '../Checkbox/index.ts'
import type { Dialog } from '../Dialog/index.ts'
import { InputGroup } from '../InputGroup/index.ts'
import { Select } from '../Select/index.ts'
import {
  type TextInputProps,
  TextInput
} from '../TextInput/index.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import {
  type FormButtonProps,
  type FormControlProps,
  type FormRefusalProps,
  Form,
  FormButton,
  FormControl,
  FormField,
  FormFieldset,
  FormHint,
  FormLabel,
  FormMessage,
  FormRefusal,
  FormResult
} from './Form.tsx'

/**
 * Wait until what is kept silent is said.
 */
function waitOutSilence() {
  act(() => {
    vi.runOnlyPendingTimers()
  })
}

describe('react', () => {
  describe('components', () => {
    describe('Form', () => {
      describe('Form', () => {
        it('should submit', () => {
          const onSubmit = vi.fn(event => event.preventDefault())

          render(
            <Form
              aria-label='Sign in'
              onSubmit={onSubmit}
            />
          )
          screen.getByRole<HTMLFormElement>('form').requestSubmit()

          expect(onSubmit).toHaveBeenCalledOnce()
        })

        it('should refuse a submit while busy', () => {
          const onSubmit = vi.fn()
          const onSubmitCapture = vi.fn()

          render(
            <Form
              busy
              aria-label='Sign in'
              onSubmit={onSubmit}
              onSubmitCapture={onSubmitCapture}
            />
          )

          const form = screen.getByRole('form')

          // `false` says that the default action, which would leave the page, is cancelled
          expect(fireEvent.submit(form)).toBe(false)
          expect(onSubmit).not.toHaveBeenCalled()
          expect(onSubmitCapture).not.toHaveBeenCalled()
        })

        it('should make its controls and buttons busy while it is', () => {
          const renderForm = (busy: boolean) => (
            <Form busy={busy}>
              <FormControl
                as={TextInput}
                aria-label='Email'
              />
              <FormButton
                as={Button}
                type='submit'
              >
                Save
              </FormButton>
              <Button>Cancel</Button>
            </Form>
          )
          const { rerender } = render(renderForm(false))
          const control = screen.getByRole('textbox')
          const save = screen.getByRole('button', {
            name: 'Save'
          })
          const cancel = screen.getByRole('button', {
            name: 'Cancel'
          })

          expect(control).not.toHaveAttribute('aria-disabled')
          expect(save).not.toHaveAttribute('aria-disabled')

          rerender(renderForm(true))

          expect(control).toHaveAttribute('aria-disabled', 'true')
          expect(control).toHaveAttribute('readonly')
          expect(save).toHaveAttribute('aria-disabled', 'true')
          expect(cancel).not.toHaveAttribute('aria-disabled')
        })

        it('should never be inert when the browser has rendered it', () => {
          const inerts: boolean[] = []

          render(
            <Form
              ref={(form) => {
                if (form) {
                  inerts.push(form.inert)
                }
              }}
            />
          )

          expect(inerts).toEqual([false])
        })

        it('should be inert when its consumer says so', () => {
          render(
            <Form
              inert
              aria-label='Sign in'
            />
          )

          expect(screen.getByLabelText('Sign in')).toHaveAttribute('inert')
        })

        describe('rendered by a server', () => {
          afterEach(() => {
            vi.restoreAllMocks()
            document.body.replaceChildren()
          })

          // As the page comes, before its scripts, and then as they take it over
          function renderOnServer(view: ReactNode) {
            const container = document.body.appendChild(document.createElement('div'))

            container.innerHTML = renderToString(view)

            return () => render(view, {
              container,
              hydrate: true
            })
          }

          it('should be inert until the page hydrates', () => {
            const hydrate = renderOnServer(
              <Form aria-label='Sign in'/>
            )
            const form = screen.getByLabelText('Sign in')

            expect(form).toHaveAttribute('inert')

            hydrate()

            expect(screen.getByLabelText('Sign in')).toBe(form)
            expect(form).not.toHaveAttribute('inert')
          })

          it('should hydrate with nothing for React to complain of', () => {
            const onError = vi.spyOn(console, 'error')
            const hydrate = renderOnServer(
              <Form/>
            )

            hydrate()

            expect(onError).not.toHaveBeenCalled()
          })

          it('should be live from the start with an `action`', () => {
            renderOnServer(
              <Form
                action='/search'
                aria-label='Search'
              />
            )

            expect(screen.getByLabelText('Search')).not.toHaveAttribute('inert')
          })

          it('should give focus to a field with `autoFocus` once it is live', () => {
            const hydrate = renderOnServer(
              <Form>
                <TextInput aria-label='Name'/>
                <TextInput
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- what is under test
                  autoFocus
                  aria-label='Email'
                />
              </Form>
            )

            screen.getByLabelText('Email').focus()

            expect(document.body).toHaveFocus()

            hydrate()

            expect(screen.getByLabelText('Email')).toHaveFocus()
          })

          it('should leave focus where the person has put it by then', () => {
            const hydrate = renderOnServer(
              <>
                <button>Menu</button>
                <Form>
                  <TextInput
                    // oxlint-disable-next-line jsx-a11y/no-autofocus -- what is under test
                    autoFocus
                    aria-label='Email'
                  />
                </Form>
              </>
            )

            screen.getByText('Menu').focus()
            hydrate()

            expect(screen.getByText('Menu')).toHaveFocus()
          })
        })
      })

      describe('FormField', () => {
        it('should name and describe its control', () => {
          render(
            <FormField id='email'>
              <FormLabel>Email</FormLabel>
              <FormControl as={TextInput}/>
              <FormHint>Only to sign in</FormHint>
              <FormMessage>No such email</FormMessage>
            </FormField>
          )

          const control = screen.getByRole('textbox', {
            name: 'Email'
          })

          expect(control.id).toBe('email')
          expect(control).toHaveAccessibleDescription('Only to sign in No such email')
        })

        it('should name and describe its control without an id', () => {
          render(
            <>
              <FormField>
                <FormLabel>Email</FormLabel>
                <FormControl as={TextInput}/>
                <FormHint>Only to sign in</FormHint>
              </FormField>
              <FormField>
                <FormLabel>Phone</FormLabel>
                <FormControl as={TextInput}/>
                <FormHint>Only for the courier</FormHint>
              </FormField>
            </>
          )

          expect(screen.getByRole('textbox', {
            name: 'Email'
          })).toHaveAccessibleDescription('Only to sign in')
          expect(screen.getByRole('textbox', {
            name: 'Phone'
          })).toHaveAccessibleDescription('Only for the courier')
        })

        it('should leave the control with no description without a hint and a message', () => {
          render(
            <FormField id='email'>
              <FormLabel>Email</FormLabel>
              <FormControl as={TextInput}/>
            </FormField>
          )

          expect(screen.getByRole('textbox')).not.toHaveAccessibleDescription()
        })

        it('should make its control invalid while it is', () => {
          const renderField = (invalid: boolean) => (
            <FormField
              id='email'
              invalid={invalid}
            >
              <FormControl as={TextInput}/>
            </FormField>
          )
          const { rerender } = render(renderField(false))
          const control = screen.getByRole('textbox')

          expect(control).toHaveAttribute('aria-invalid', 'false')

          rerender(renderField(true))

          expect(control).toHaveAttribute('aria-invalid', 'true')
        })

        it('should leave it to the browser whether its control is invalid when it does not say', () => {
          render(
            <FormField id='email'>
              <FormControl as={TextInput}/>
            </FormField>
          )

          expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid')
        })

        it('should wire a control inside an InputGroup', () => {
          render(
            <FormField id='weight'>
              <FormLabel>Weight</FormLabel>
              <InputGroup end='kg'>
                <FormControl as={TextInput}/>
              </InputGroup>
              <FormHint>With the pot</FormHint>
            </FormField>
          )

          expect(screen.getByRole('textbox', {
            name: 'Weight'
          })).toHaveAccessibleDescription('With the pot')
        })

        it('should leave a control that is not a part of it alone', () => {
          render(
            <Form busy>
              <FormField id='phone'>
                <FormLabel>Phone</FormLabel>
                <Select aria-label='Country'/>
                <FormControl as={TextInput}/>
              </FormField>
            </Form>
          )

          const other = screen.getByRole('combobox')

          expect(other).not.toHaveAttribute('id')
          expect(other).not.toHaveAttribute('aria-describedby')
          expect(other).not.toHaveAttribute('aria-disabled')
        })
      })

      describe('FormFieldset', () => {
        it('should describe each of its controls', () => {
          render(
            <FormFieldset id='letters'>
              <legend>Letters</legend>
              <FormHint>Once a week</FormHint>
              <FormControl
                id='plants'
                as={Checkbox}
                aria-label='Plants'
              />
              <FormControl
                as={Checkbox}
                aria-label='News'
              />
              <FormMessage>Choose one</FormMessage>
            </FormFieldset>
          )

          const [plants, news] = screen.getAllByRole('checkbox')

          expect(screen.getByRole('group', {
            name: 'Letters'
          }).id).toBe('letters')
          expect(plants.id).toBe('plants')
          expect(plants).toHaveAccessibleDescription('Once a week Choose one')
          expect(news).not.toHaveAttribute('id')
          expect(news).toHaveAccessibleDescription('Once a week Choose one')
        })

        it('should describe its controls without an id', () => {
          render(
            <FormFieldset>
              <legend>Letters</legend>
              <FormHint>Once a week</FormHint>
              <FormControl as={Checkbox}/>
              <FormField>
                <FormControl as={TextInput}/>
                <FormHint>Only for the letters</FormHint>
              </FormField>
            </FormFieldset>
          )

          expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Once a week')
          expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Only for the letters Once a week')
        })

        it('should make each of its controls invalid while it is', () => {
          render(
            <FormFieldset
              id='letters'
              invalid
            >
              <FormControl
                as={Checkbox}
                aria-label='Plants'
              />
              <FormControl
                as={Checkbox}
                aria-label='News'
              />
            </FormFieldset>
          )

          const [plants, news] = screen.getAllByRole('checkbox')

          expect(plants).toBeInvalid()
          expect(news).toBeInvalid()
        })

        it('should describe the control of a field in it after the field does', () => {
          render(
            <FormFieldset id='passport'>
              <FormHint>As in the passport</FormHint>
              <FormFieldset id='name'>
                <FormField id='first'>
                  <FormControl
                    as={TextInput}
                    aria-describedby='rules'
                  />
                  <FormHint>Without a patronymic</FormHint>
                </FormField>
                <FormMessage>Fill in both</FormMessage>
              </FormFieldset>
              <div id='rules'>In Latin letters</div>
            </FormFieldset>
          )

          const control = screen.getByRole('textbox')

          expect(control.id).toBe('first')
          expect(control).toHaveAccessibleDescription('Without a patronymic Fill in both As in the passport In Latin letters')
        })

        it('should make the control of a field in it invalid, unless the field says otherwise', () => {
          render(
            <FormFieldset
              id='name'
              invalid
            >
              <FormField id='first'>
                <FormControl
                  as={TextInput}
                  aria-label='First'
                />
              </FormField>
              <FormField
                id='last'
                invalid={false}
              >
                <FormControl
                  as={TextInput}
                  aria-label='Last'
                />
              </FormField>
            </FormFieldset>
          )

          expect(screen.getByLabelText('First')).toBeInvalid()
          expect(screen.getByLabelText('Last')).not.toBeInvalid()
        })

        it('should be no wider than its container', () => {
          render(
            <div
              style={{
                inlineSize: 100
              }}
            >
              <FormFieldset
                id='letters'
                style={{
                  overflowX: 'auto'
                }}
              >
                {'a'.repeat(100)}
              </FormFieldset>
            </div>
          )

          const { width } = screen.getByRole('group').getBoundingClientRect()

          expect(width).toBeLessThanOrEqual(100)
        })
      })

      describe('FormLabel', () => {
        it('should give a press to the control', async () => {
          render(
            <FormField id='email'>
              <FormLabel>Email</FormLabel>
              <FormControl as={TextInput}/>
            </FormField>
          )
          await userEvent.click(screen.getByText('Email'))

          expect(screen.getByRole('textbox')).toHaveFocus()
        })

        it('should refuse a press while the form is busy', async () => {
          const onClick = vi.fn()

          render(
            <Form busy>
              <FormField id='sort'>
                <FormLabel onClick={onClick}>Sort by</FormLabel>
                <FormControl as={Select}/>
                <FormButton as={Button}>Save</FormButton>
              </FormField>
            </Form>
          )
          screen.getByRole('button').focus()
          await userEvent.click(screen.getByText('Sort by'), {
            force: true
          })

          expect(onClick).not.toHaveBeenCalled()
          expect(screen.getByRole('button')).toHaveFocus()
        })

        it('should be heard and not seen in a VisuallyHidden', () => {
          render(
            <FormField id='search'>
              <VisuallyHidden as={FormLabel}>Search</VisuallyHidden>
              <FormControl as={TextInput}/>
            </FormField>
          )

          expect(screen.getByRole('textbox', {
            name: 'Search'
          })).toBeVisible()
        })
      })

      describe('FormControl', () => {
        it('should give the control its own props', () => {
          const ref = vi.fn()

          render(
            <FormControl
              ref={ref}
              className='custom'
              id='sort'
              as={Select}
              defaultValue='old'
              aria-label='Sort by'
              aria-invalid
            >
              <option value='new'>Newest first</option>
              <option value='old'>Oldest first</option>
            </FormControl>
          )

          const control = screen.getByRole('combobox')

          expect(control.id).toBe('sort')
          expect(control).toHaveClass('custom')
          expect(control).toHaveValue('old')
          expect(control).toBeInvalid()
          expect(control).not.toHaveAttribute('aria-describedby')
          expect(ref).toHaveBeenCalledWith(control)
        })

        it('should be busy by itself', () => {
          render(
            <Form>
              <FormControl
                busy
                as={TextInput}
                aria-label='City'
              />
            </Form>
          )

          expect(screen.getByRole('textbox')).toHaveAttribute('aria-disabled', 'true')
        })

        it('should add its own description after that of the field', () => {
          render(
            <FormField id='password'>
              <FormControl
                as={TextInput}
                aria-describedby='rules'
              />
              <div id='rules'>8 characters</div>
              <FormHint>Not an old one</FormHint>
            </FormField>
          )

          expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Not an old one 8 characters')
        })

        it('should be as valid as it says itself', () => {
          render(
            <FormFieldset
              id='terms'
              invalid
            >
              <FormControl
                as={Checkbox}
                aria-label='News, if you like'
                aria-invalid={false}
              />
            </FormFieldset>
          )

          expect(screen.getByRole('checkbox')).not.toBeInvalid()
        })

        it('should take only a control that can be busy', () => {
          expectTypeOf<FormControlProps<typeof TextInput>['as']>().toEqualTypeOf<typeof TextInput>()
          expectTypeOf<FormControlProps<typeof Dialog>['as']>().toBeNever()
          expectTypeOf<FormControlProps<typeof VisuallyHidden>['as']>().toBeNever()
        })

        it('should take the props of the control', () => {
          expectTypeOf<FormControlProps<typeof TextInput>['type']>().toEqualTypeOf<TextInputProps['type']>()
          expectTypeOf<FormControlProps<typeof TextInput>>().not.toHaveProperty('start')
        })
      })

      describe('FormButton', () => {
        it('should refuse a press while the form is busy', async () => {
          const onClick = vi.fn()

          render(
            <Form busy>
              <FormButton
                as={Button}
                onClick={onClick}
              >
                Clear
              </FormButton>
            </Form>
          )
          await userEvent.click(screen.getByRole('button'), {
            force: true
          })

          expect(onClick).not.toHaveBeenCalled()
        })

        it('should give its handler the event of the button', async () => {
          const onClick = vi.fn()

          render(
            <Form>
              <FormButton
                as={Button}
                onClick={event => onClick(event.currentTarget.type)}
              >
                Clear
              </FormButton>
            </Form>
          )
          await userEvent.click(screen.getByRole('button'))

          expect(onClick).toHaveBeenCalledWith('button')
        })

        it('should be busy by itself', () => {
          render(
            <Form>
              <FormButton
                busy
                as={Button}
              >
                Locate
              </FormButton>
            </Form>
          )

          expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
        })

        it('should take neither the id nor the description of a field', () => {
          render(
            <FormField id='city'>
              <FormControl as={TextInput}/>
              <FormButton as={Button}>Clear</FormButton>
            </FormField>
          )

          expect(screen.getByRole('button')).not.toHaveAttribute('id')
          expect(screen.getByRole('button')).not.toHaveAttribute('aria-describedby')
        })

        it('should take the props of a polymorphic button', () => {
          expectTypeOf<FormButtonProps<typeof Button>['type']>().toEqualTypeOf<ButtonProps['type']>()
        })
      })

      describe('FormHint', () => {
        it('should leave focus in the control when a button in it is pressed', async () => {
          const onClick = vi.fn()
          const onBlur = vi.fn()

          render(
            <FormField>
              <FormControl
                as={TextInput}
                onBlur={onBlur}
              />
              <FormHint>
                <button onClick={onClick}>Make one up</button>
              </FormHint>
            </FormField>
          )
          screen.getByRole('textbox').focus()
          await userEvent.click(screen.getByRole('button'))

          expect(onClick).toHaveBeenCalledOnce()
          expect(onBlur).not.toHaveBeenCalled()
          expect(screen.getByRole('textbox')).toHaveFocus()
        })
      })

      describe('FormMessage', () => {
        it('should be a live region before its message comes', () => {
          const renderMessage = (message?: string) => (
            <FormMessage data-testid='message'>
              {message}
            </FormMessage>
          )
          const { rerender } = render(renderMessage())
          const region = screen.getByTestId('message')

          expect(region).toHaveAttribute('aria-live', 'polite')
          expect(region).toBeEmptyDOMElement()

          rerender(renderMessage('No such email'))

          expect(screen.getByTestId('message')).toBe(region)
          expect(region).toHaveTextContent('No such email')
        })

        it('should take no place in the layout while it is empty', () => {
          const renderField = (message?: string) => (
            <FormField
              id='email'
              style={{
                display: 'grid',
                gap: 10
              }}
              data-testid='field'
            >
              <FormControl as={TextInput}/>
              <FormMessage>
                {message}
              </FormMessage>
            </FormField>
          )
          const { rerender } = render(renderField())
          const field = screen.getByTestId('field')
          const control = screen.getByRole('textbox')

          expect(field.offsetHeight).toBe(control.offsetHeight)

          rerender(renderField('No such email'))

          expect(field.offsetHeight).toBeGreaterThan(control.offsetHeight + 10)
        })

        it('should not lose the press on a button in it to the error of a control that is left', async () => {
          const onMouseDown = vi.fn()
          const onClick = vi.fn()

          function Field() {
            const [error, setError] = useState('')

            return (
              <FormField>
                <FormControl
                  as={TextInput}
                  onBlur={() => setError('Choose a plant')}
                />
                <FormMessage onMouseDown={onMouseDown}>
                  {error || <button onClick={onClick}>Show the guesses</button>}
                </FormMessage>
              </FormField>
            )
          }

          render(
            <Field/>
          )
          screen.getByRole('textbox').focus()
          await userEvent.click(screen.getByRole('button'))

          expect(onClick).toHaveBeenCalledOnce()
          expect(onMouseDown).toHaveBeenCalledOnce()
          expect(screen.getByRole('textbox')).toHaveFocus()
        })
      })

      describe('FormRefusal', () => {
        beforeEach(() => {
          vi.useFakeTimers()
        })

        afterEach(() => {
          vi.useRealTimers()
        })

        it('should show its words at once, and have them said in new nodes after a silence', () => {
          render(
            <FormMessage>
              <FormRefusal
                of={[]}
                data-testid='refusal'
              >
                <p>Up to 5 MB</p>
              </FormRefusal>
            </FormMessage>
          )

          const refusal = screen.getByTestId('refusal')
          const words = screen.getByText('Up to 5 MB')

          expect(refusal).toHaveAttribute('inert')

          waitOutSilence()

          expect(refusal).not.toHaveAttribute('inert')
          // Not the element from before: a live region tells of what comes into it
          expect(screen.getByText('Up to 5 MB')).not.toBe(words)
        })

        it('should do so again at a new refusal in the same words, and only then', () => {
          const renderMessage = (refused: object) => (
            <FormMessage>
              <FormRefusal
                of={refused}
                data-testid='refusal'
              >
                <p>Up to 5 MB</p>
              </FormRefusal>
            </FormMessage>
          )
          const refused = [new File([], 'garden.png')]
          const { rerender } = render(renderMessage(refused))
          const refusal = screen.getByTestId('refusal')

          waitOutSilence()

          const words = screen.getByText('Up to 5 MB')

          rerender(renderMessage(refused))

          expect(refusal).not.toHaveAttribute('inert')
          expect(screen.getByText('Up to 5 MB')).toBe(words)

          rerender(renderMessage([...refused]))

          expect(screen.getByTestId('refusal')).toBe(refusal)
          expect(refusal).toHaveAttribute('inert')

          waitOutSilence()

          expect(refusal).not.toHaveAttribute('inert')
          expect(screen.getByText('Up to 5 MB')).not.toBe(words)
        })

        it('should have only the last said of a few that come one upon another', () => {
          const renderRefusal = (words: string) => (
            <FormRefusal
              of={[words]}
              data-testid='refusal'
            >
              {words}
            </FormRefusal>
          )
          const { rerender, unmount } = render(renderRefusal('Up to 5 MB'))

          rerender(renderRefusal('Not an image'))

          expect(vi.getTimerCount()).toBe(1)

          waitOutSilence()

          expect(screen.getByTestId('refusal')).not.toHaveAttribute('inert')
          expect(screen.getByTestId('refusal')).toHaveTextContent('Not an image')

          rerender(renderRefusal('Up to 5 MB'))
          unmount()

          expect(vi.getTimerCount()).toBe(0)
        })

        it('should come into view at each refusal, and not as its owner is drawn again', () => {
          const renderMessage = (refused: object) => (
            <div
              style={{
                blockSize: 100,
                overflow: 'auto'
              }}
              data-testid='scroller'
            >
              <div
                style={{
                  blockSize: 500
                }}
              />
              <FormRefusal of={refused}>Up to 5 MB</FormRefusal>
            </div>
          )
          const refused = [new File([], 'garden.png')]
          const { rerender } = render(renderMessage(refused))
          const scroller = screen.getByTestId('scroller')
          const end = scroller.scrollHeight - scroller.clientHeight

          expect(scroller.scrollTop).toBe(end)

          scroller.scrollTop = 0
          rerender(renderMessage(refused))

          expect(scroller.scrollTop).toBe(0)

          rerender(renderMessage([...refused]))

          expect(scroller.scrollTop).toBe(end)
        })

        it('should give its element the props and `ref`, and be no object of its own to a screen reader', () => {
          const ref = vi.fn()
          const { rerender } = render(
            <FormRefusal
              ref={ref}
              className='refusal'
              of={[]}
              data-testid='refusal'
            />
          )
          const refusal = screen.getByTestId('refusal')

          expect(refusal).toHaveClass('refusal')
          expect(refusal).toHaveRole('none')

          rerender(
            <FormRefusal
              ref={ref}
              of={[]}
            />
          )

          expect(ref).toHaveBeenCalledExactlyOnceWith(refusal)
        })

        it('should take only what tells one refusal from the next, and no role to be said twice by', () => {
          expectTypeOf<File[]>().toExtend<FormRefusalProps['of']>()
          expectTypeOf<Error>().toExtend<FormRefusalProps['of']>()
          expectTypeOf<string>().not.toExtend<FormRefusalProps['of']>()
          expectTypeOf<boolean>().not.toExtend<FormRefusalProps['of']>()
          expectTypeOf<FormRefusalProps>().not.toHaveProperty('role')
        })
      })

      describe('FormResult', () => {
        afterEach(() => {
          vi.useRealTimers()
        })

        it('should be a live region before its words come, and take no place in the layout until then', () => {
          const renderForm = (result?: string) => (
            <Form
              style={{
                display: 'grid',
                gap: 10
              }}
              aria-label='Sign in'
            >
              <Button>Sign in</Button>
              <FormResult data-testid='result'>
                {result}
              </FormResult>
            </Form>
          )
          const { rerender } = render(renderForm())
          const region = screen.getByTestId('result')
          const form = screen.getByRole('form')
          const button = screen.getByRole('button')

          expect(region).toHaveAttribute('aria-live', 'polite')
          expect(region).toBeEmptyDOMElement()
          expect(form.offsetHeight).toBe(button.offsetHeight)

          rerender(renderForm('Wrong password'))

          expect(screen.getByTestId('result')).toBe(region)
          expect(region).toHaveTextContent('Wrong password')
          expect(form.offsetHeight).toBeGreaterThan(button.offsetHeight + 10)
        })

        it('should show nothing while the form is busy, and the same words anew after it', () => {
          const renderForm = (busy: boolean) => (
            <Form busy={busy}>
              <FormResult data-testid='result'>
                <p>Wrong password</p>
              </FormResult>
            </Form>
          )
          const { rerender } = render(renderForm(false))
          const words = screen.getByText('Wrong password')

          vi.useFakeTimers()
          rerender(renderForm(true))

          expect(screen.getByTestId('result')).toBeEmptyDOMElement()

          waitOutSilence()
          rerender(renderForm(false))

          // Not the element from before: a live region tells of what comes into it
          expect(screen.getByText('Wrong password')).not.toBe(words)
        })

        it('should keep the words back for a moment after an answer that comes at once', () => {
          const renderForm = (busy: boolean) => (
            <Form busy={busy}>
              <FormResult data-testid='result'>No network</FormResult>
            </Form>
          )
          const { rerender } = render(renderForm(false))
          const result = screen.getByTestId('result')

          vi.useFakeTimers()
          rerender(renderForm(true))
          rerender(renderForm(false))

          expect(result).toBeEmptyDOMElement()

          waitOutSilence()

          expect(result).toHaveTextContent('No network')
        })

        it('should come into view, and stay where it is as the page opens', async () => {
          const renderForm = (busy: boolean) => (
            <Form
              busy={busy}
              style={{
                blockSize: 100,
                overflow: 'auto'
              }}
              aria-label='Sign in'
            >
              <div
                style={{
                  blockSize: 500
                }}
              />
              <FormResult>Wrong password</FormResult>
            </Form>
          )
          const { rerender } = render(renderForm(false))
          const form = screen.getByRole('form')

          await waitFor(() => expect(screen.getByText('Wrong password')).toBeInTheDocument())

          expect(form.scrollTop).toBe(0)

          rerender(renderForm(true))
          rerender(renderForm(false))

          await waitFor(() => expect(form.scrollTop).toBe(form.scrollHeight - form.clientHeight))
        })

        it('should give its element the props and `ref`', () => {
          const ref = vi.fn()

          render(
            <FormResult
              ref={ref}
              className='result'
              aria-live='assertive'
              data-testid='result'
            />
          )

          const result = screen.getByTestId('result')

          expect(result).toHaveClass('result')
          expect(result).toHaveAttribute('aria-live', 'assertive')
          expect(ref).toHaveBeenCalledExactlyOnceWith(result)
        })
      })
    })
  })
})
