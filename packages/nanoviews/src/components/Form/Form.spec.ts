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
  fireEvent,
  render,
  screen,
  waitFor
} from '@nanoviews/testing-library'
import {
  type Accessor,
  signal
} from 'nanoviews/store'
import {
  button,
  context$,
  div,
  legend,
  option,
  p,
  if_
} from 'nanoviews'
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
} from './Form.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Form', () => {
      describe('Form', () => {
        it('should submit', () => {
          const onSubmit = vi.fn((event: Event) => event.preventDefault())

          render(Form({
            'aria-label': 'Sign in',
            onSubmit
          }))
          screen.getByRole<HTMLFormElement>('form').requestSubmit()

          expect(onSubmit).toHaveBeenCalledOnce()
        })

        it('should refuse a submit while busy', () => {
          const onSubmit = vi.fn()
          const onSubmitCapture = vi.fn()

          render(Form({
            busy: true,
            'aria-label': 'Sign in',
            onSubmit,
            onSubmitCapture
          }))

          const form = screen.getByRole('form')

          // `false` says that the default action, which would leave the page, is cancelled
          expect(fireEvent.submit(form)).toBe(false)
          expect(onSubmit).not.toHaveBeenCalled()
          expect(onSubmitCapture).not.toHaveBeenCalled()
        })

        it('should make its controls and buttons busy while it is', () => {
          const $busy = signal(false)

          render(Form({
            busy: $busy
          })(
            FormControl({
              as: TextInput,
              'aria-label': 'Email'
            }),
            FormButton({
              as: Button,
              type: 'submit'
            })(
              'Save'
            ),
            Button()('Cancel')
          ))

          const control = screen.getByRole('textbox')
          const save = screen.getByRole('button', {
            name: 'Save'
          })
          const cancel = screen.getByRole('button', {
            name: 'Cancel'
          })

          expect(control).not.toHaveAttribute('aria-disabled')
          expect(save).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(control).toHaveAttribute('aria-disabled', 'true')
          expect(control).toHaveAttribute('readonly')
          expect(save).toHaveAttribute('aria-disabled', 'true')
          expect(cancel).not.toHaveAttribute('aria-disabled')
        })
      })

      describe('FormField', () => {
        it('should name and describe its control', () => {
          render(Form()(
            FormField({
              id: 'email'
            })(
              FormLabel()('Email'),
              FormControl({
                as: TextInput
              }),
              FormHint()('Only to sign in'),
              FormMessage()('No such email')
            )
          ))

          const control = screen.getByRole('textbox', {
            name: 'Email'
          })

          expect(control.id).toBe('email')
          expect(control).toHaveAccessibleDescription('Only to sign in No such email')
        })

        it('should name and describe its control without an id', () => {
          render(Form()(
            FormField()(
              FormLabel()('Email'),
              FormControl({
                as: TextInput
              }),
              FormHint()('Only to sign in')
            ),
            FormField()(
              FormLabel()('Phone'),
              FormControl({
                as: TextInput
              }),
              FormHint()('Only for the courier')
            )
          ))

          expect(screen.getByRole('textbox', {
            name: 'Email'
          })).toHaveAccessibleDescription('Only to sign in')
          expect(screen.getByRole('textbox', {
            name: 'Phone'
          })).toHaveAccessibleDescription('Only for the courier')
        })

        it('should leave the control with no description without a hint and a message', () => {
          render(Form()(
            FormField({
              id: 'email'
            })(
              FormLabel()('Email'),
              FormControl({
                as: TextInput
              })
            )
          ))

          expect(screen.getByRole('textbox')).not.toHaveAccessibleDescription()
        })

        it('should make its control invalid while it is', () => {
          const $invalid = signal(false)

          render(Form()(
            FormField({
              id: 'email',
              invalid: $invalid
            })(
              FormControl({
                as: TextInput
              })
            )
          ))

          const control = screen.getByRole('textbox')

          expect(control).toHaveAttribute('aria-invalid', 'false')

          $invalid(true)

          expect(control).toHaveAttribute('aria-invalid', 'true')
        })

        it('should leave it to the browser whether its control is invalid when it does not say', () => {
          render(Form()(
            FormField({
              id: 'email'
            })(
              FormControl({
                as: TextInput
              })
            )
          ))

          expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid')
        })

        it('should wire a control inside an InputGroup', () => {
          render(Form()(
            FormField({
              id: 'weight'
            })(
              FormLabel()('Weight'),
              InputGroup({
                end: 'kg'
              })(
                FormControl({
                  as: TextInput
                })
              ),
              FormHint()('With the pot')
            )
          ))

          expect(screen.getByRole('textbox', {
            name: 'Weight'
          })).toHaveAccessibleDescription('With the pot')
        })

        it('should leave a control that is not a part of it alone', () => {
          render(Form({
            busy: true
          })(
            FormField({
              id: 'phone'
            })(
              FormLabel()('Phone'),
              Select({
                'aria-label': 'Country'
              }),
              FormControl({
                as: TextInput
              })
            )
          ))

          const other = screen.getByRole('combobox')

          expect(other).not.toHaveAttribute('id')
          expect(other).not.toHaveAttribute('aria-describedby')
          expect(other).not.toHaveAttribute('aria-disabled')
        })
      })

      describe('FormFieldset', () => {
        it('should describe each of its controls', () => {
          render(Form()(
            FormFieldset({
              id: 'letters'
            })(
              legend()('Letters'),
              FormHint()('Once a week'),
              FormControl({
                id: 'plants',
                as: Checkbox,
                'aria-label': 'Plants'
              }),
              FormControl({
                as: Checkbox,
                'aria-label': 'News'
              }),
              FormMessage()('Choose one')
            )
          ))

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
          render(Form()(
            FormFieldset()(
              legend()('Letters'),
              FormHint()('Once a week'),
              FormControl({
                as: Checkbox
              }),
              FormField()(
                FormControl({
                  as: TextInput
                }),
                FormHint()('Only for the letters')
              )
            )
          ))

          expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Once a week')
          expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Only for the letters Once a week')
        })

        it('should make each of its controls invalid while it is', () => {
          render(Form()(
            FormFieldset({
              id: 'letters',
              invalid: true
            })(
              FormControl({
                as: Checkbox,
                'aria-label': 'Plants'
              }),
              FormControl({
                as: Checkbox,
                'aria-label': 'News'
              })
            )
          ))

          const [plants, news] = screen.getAllByRole('checkbox')

          expect(plants).toBeInvalid()
          expect(news).toBeInvalid()
        })

        it('should describe the control of a field in it after the field does', () => {
          render(Form()(
            FormFieldset({
              id: 'passport'
            })(
              FormHint()('As in the passport'),
              FormFieldset({
                id: 'name'
              })(
                FormField({
                  id: 'first'
                })(
                  FormControl({
                    as: TextInput,
                    'aria-describedby': 'rules'
                  }),
                  FormHint()('Without a patronymic')
                ),
                FormMessage()('Fill in both')
              ),
              div({
                id: 'rules'
              })(
                'In Latin letters'
              )
            )
          ))

          const control = screen.getByRole('textbox')

          expect(control.id).toBe('first')
          expect(control).toHaveAccessibleDescription('Without a patronymic Fill in both As in the passport In Latin letters')
        })

        it('should make the control of a field in it invalid, unless the field says otherwise', () => {
          const $invalid = signal(false)

          render(Form()(
            FormFieldset({
              id: 'name',
              invalid: $invalid
            })(
              FormField({
                id: 'first'
              })(
                FormControl({
                  as: TextInput,
                  'aria-label': 'First'
                })
              ),
              FormField({
                id: 'last',
                invalid: false
              })(
                FormControl({
                  as: TextInput,
                  'aria-label': 'Last'
                })
              )
            )
          ))
          $invalid(true)

          expect(screen.getByLabelText('First')).toBeInvalid()
          expect(screen.getByLabelText('Last')).not.toBeInvalid()
        })

        it('should be no wider than its container', () => {
          render(Form()(
            div({
              style: {
                inlineSize: '100px'
              }
            })(
              FormFieldset({
                id: 'letters',
                style: {
                  overflowX: 'auto'
                }
              })(
                'a'.repeat(100)
              )
            )
          ))

          const { width } = screen.getByRole('group').getBoundingClientRect()

          expect(width).toBeLessThanOrEqual(100)
        })
      })

      describe('FormLabel', () => {
        it('should give a press to the control', async () => {
          render(Form()(
            FormField({
              id: 'email'
            })(
              FormLabel()('Email'),
              FormControl({
                as: TextInput
              })
            )
          ))
          await userEvent.click(screen.getByText('Email'))

          expect(screen.getByRole('textbox')).toHaveFocus()
        })

        it('should refuse a press while the form is busy', async () => {
          const onClick = vi.fn()

          render(Form({
            busy: true
          })(
            FormField({
              id: 'sort'
            })(
              FormLabel({
                onClick
              })(
                'Sort by'
              ),
              FormControl({
                as: Select
              }),
              FormButton({
                as: Button
              })(
                'Save'
              )
            )
          ))
          screen.getByRole('button').focus()
          await userEvent.click(screen.getByText('Sort by'), {
            force: true
          })

          expect(onClick).not.toHaveBeenCalled()
          expect(screen.getByRole('button')).toHaveFocus()
        })

        it('should be heard and not seen in a VisuallyHidden', () => {
          render(Form()(
            FormField({
              id: 'search'
            })(
              VisuallyHidden({
                as: FormLabel
              })(
                'Search'
              ),
              FormControl({
                as: TextInput
              })
            )
          ))

          expect(screen.getByRole('textbox', {
            name: 'Search'
          })).toBeVisible()
        })
      })

      describe('FormControl', () => {
        it('should give the control its own props', async () => {
          const $ref = signal<HTMLSelectElement | null>(null)

          render(context$()(
            FormControl({
              ref: $ref,
              class: 'custom',
              id: 'sort',
              as: Select,
              defaultValue: 'old',
              'aria-label': 'Sort by',
              'aria-invalid': true
            })(
              option({
                value: 'new'
              })(
                'Newest first'
              ),
              option({
                value: 'old'
              })(
                'Oldest first'
              )
            )
          ))

          const control = screen.getByRole('combobox')

          expect(control.id).toBe('sort')
          expect(control).toHaveClass('custom')
          await expect.poll(() => control).toHaveValue('old')
          expect(control).toBeInvalid()
          expect(control).not.toHaveAttribute('aria-describedby')
          expect($ref()).toBe(control)
        })

        it('should be busy by itself', () => {
          render(Form()(
            FormControl({
              busy: true,
              as: TextInput,
              'aria-label': 'City'
            })
          ))

          expect(screen.getByRole('textbox')).toHaveAttribute('aria-disabled', 'true')
        })

        it('should add its own description after that of the field', () => {
          render(Form()(
            FormField({
              id: 'password'
            })(
              FormControl({
                as: TextInput,
                'aria-describedby': 'rules'
              }),
              div({
                id: 'rules'
              })(
                '8 characters'
              ),
              FormHint()('Not an old one')
            )
          ))

          expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Not an old one 8 characters')
        })

        it('should be as valid as it says itself', () => {
          render(Form()(
            FormFieldset({
              id: 'terms',
              invalid: true
            })(
              FormControl({
                as: Checkbox,
                'aria-label': 'News, if you like',
                'aria-invalid': false
              })
            )
          ))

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

          render(Form({
            busy: true
          })(
            FormButton({
              as: Button,
              onClick
            })(
              'Clear'
            )
          ))
          await userEvent.click(screen.getByRole('button'), {
            force: true
          })

          expect(onClick).not.toHaveBeenCalled()
        })

        it('should give its handler the event of the button', async () => {
          const onClick = vi.fn()

          render(Form()(
            FormButton({
              as: Button,
              onClick(event) {
                onClick(event.target.type)
              }
            })(
              'Clear'
            )
          ))
          await userEvent.click(screen.getByRole('button'))

          expect(onClick).toHaveBeenCalledWith('button')
        })

        it('should be busy by itself', () => {
          render(Form()(
            FormButton({
              busy: true,
              as: Button
            })(
              'Locate'
            )
          ))

          expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
        })

        it('should take neither the id nor the description of a field', () => {
          render(Form()(
            FormField({
              id: 'city'
            })(
              FormControl({
                as: TextInput
              }),
              FormButton({
                as: Button
              })(
                'Clear'
              )
            )
          ))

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

          render(() => (
            Form()(
              FormField()(
                FormControl({
                  as: TextInput,
                  onBlur
                }),
                FormHint()(
                  button({
                    type: 'button',
                    onClick
                  })(
                    'Make one up'
                  )
                )
              )
            )
          ))
          screen.getByRole('textbox').focus()
          await userEvent.click(screen.getByRole('button'))

          expect(onClick).toHaveBeenCalledOnce()
          expect(onBlur).not.toHaveBeenCalled()
          expect(screen.getByRole('textbox')).toHaveFocus()
        })
      })

      describe('FormMessage', () => {
        it('should be a live region before its message comes', () => {
          const $message = signal('')

          render(context$()(
            FormMessage({
              'data-testid': 'message'
            })(
              $message
            )
          ))

          const region = screen.getByTestId('message')

          expect(region).toHaveAttribute('aria-live', 'polite')
          expect(region).toHaveTextContent('')

          $message('No such email')

          expect(region).toHaveTextContent('No such email')
        })

        it('should take no place in the layout while it is empty', () => {
          const $message = signal('')

          render(Form()(
            FormField({
              style: {
                display: 'grid',
                gap: '10px'
              },
              id: 'email',
              'data-testid': 'field'
            })(
              FormControl({
                as: TextInput
              }),
              FormMessage()($message)
            )
          ))

          const field = screen.getByTestId('field')
          const control = screen.getByRole('textbox')

          expect(field.offsetHeight).toBe(control.offsetHeight)

          $message('No such email')

          expect(field.offsetHeight).toBeGreaterThan(control.offsetHeight + 10)
        })

        it('should not lose the press on a button in it to the error of a control that is left', async () => {
          const $error = signal('')
          const onMouseDown = vi.fn()
          const onClick = vi.fn()

          render(() => (
            Form()(
              FormField()(
                FormControl({
                  as: TextInput,
                  onBlur() {
                    $error('Choose a plant')
                  }
                }),
                FormMessage({
                  onMouseDown
                })(
                  if_($error)(
                    () => $error,
                    () => (
                      button({
                        type: 'button',
                        onClick
                      })(
                        'Show the guesses'
                      )
                    )
                  )
                )
              )
            )
          ))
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
          render(Form()(
            FormMessage()(
              FormRefusal({
                of: signal([]),
                'data-testid': 'refusal'
              })(
                p()('Up to 5 MB')
              )
            )
          ))

          const refusal = screen.getByTestId('refusal')
          const words = screen.getByText('Up to 5 MB')

          expect(refusal).toHaveAttribute('inert')

          vi.runOnlyPendingTimers()

          expect(refusal).not.toHaveAttribute('inert')
          // Not the element from before: a live region tells of what comes into it
          expect(screen.getByText('Up to 5 MB')).not.toBe(words)
        })

        it('should do so again at a new refusal in the same words', () => {
          const $refused = signal([new File([], 'garden.png')])

          render(Form()(
            FormMessage()(
              FormRefusal({
                of: $refused,
                'data-testid': 'refusal'
              })(
                p()('Up to 5 MB')
              )
            )
          ))

          const refusal = screen.getByTestId('refusal')

          vi.runOnlyPendingTimers()

          const words = screen.getByText('Up to 5 MB')

          $refused([...$refused()])

          expect(screen.getByTestId('refusal')).toBe(refusal)
          expect(refusal).toHaveAttribute('inert')

          vi.runOnlyPendingTimers()

          expect(refusal).not.toHaveAttribute('inert')
          expect(screen.getByText('Up to 5 MB')).not.toBe(words)
        })

        it('should have only the last said of a few that come one upon another, and none once it has gone', () => {
          const $refused = signal<{ words: string } | undefined>({
            words: 'Up to 5 MB'
          })

          render(Form()(
            if_($refused)($refusal => (
              FormRefusal({
                of: $refusal,
                'data-testid': 'refusal'
              })(
                () => $refusal().words
              )
            ))
          ))
          $refused({
            words: 'Not an image'
          })

          expect(vi.getTimerCount()).toBe(1)

          vi.runOnlyPendingTimers()

          expect(screen.getByTestId('refusal')).not.toHaveAttribute('inert')
          expect(screen.getByTestId('refusal')).toHaveTextContent('Not an image')

          $refused({
            words: 'Up to 5 MB'
          })
          $refused(undefined)

          expect(screen.queryByTestId('refusal')).not.toBeInTheDocument()
          expect(vi.getTimerCount()).toBe(0)
        })

        it('should come into view each time', () => {
          const $refused = signal<object>([])

          render(
            div({
              style: {
                blockSize: '100px',
                overflow: 'auto'
              },
              'data-testid': 'scroller'
            })(
              div({
                style: {
                  blockSize: '500px'
                }
              }),
              FormRefusal({
                of: $refused
              })(
                'Up to 5 MB'
              )
            )
          )

          const scroller = screen.getByTestId('scroller')
          const end = scroller.scrollHeight - scroller.clientHeight

          expect(scroller.scrollTop).toBe(end)

          scroller.scrollTop = 0
          $refused([])

          expect(scroller.scrollTop).toBe(end)
        })

        it('should give its element the props and `ref`, and be no object of its own to a screen reader', () => {
          const ref = vi.fn()
          const $refused = signal<object>([])

          render(FormRefusal({
            class: 'refusal',
            ref,
            of: $refused,
            'data-testid': 'refusal'
          }))

          const refusal = screen.getByTestId('refusal')

          expect(refusal).toHaveClass('refusal')
          expect(refusal).toHaveRole('none')

          $refused([])

          expect(ref).toHaveBeenCalledExactlyOnceWith(refusal)
        })

        it('should take only what tells one refusal from the next, and no role to be said twice by', () => {
          expectTypeOf<Accessor<File[]>>().toExtend<FormRefusalProps['of']>()
          expectTypeOf<Accessor<Error>>().toExtend<FormRefusalProps['of']>()
          expectTypeOf<Accessor<string>>().not.toExtend<FormRefusalProps['of']>()
          expectTypeOf<Accessor<boolean>>().not.toExtend<FormRefusalProps['of']>()
          expectTypeOf<FormRefusalProps>().not.toHaveProperty('role')
        })
      })

      describe('FormResult', () => {
        afterEach(() => {
          vi.useRealTimers()
        })

        it('should be a live region before its words come, and take no place in the layout until then', () => {
          const $result = signal('')

          render(Form({
            style: {
              display: 'grid',
              gap: '10px'
            },
            'aria-label': 'Sign in'
          })(
            Button()('Sign in'),
            FormResult({
              'data-testid': 'result'
            })(
              $result
            )
          ))

          const region = screen.getByTestId('result')
          const form = screen.getByRole('form')
          const button = screen.getByRole('button')

          expect(region).toHaveAttribute('aria-live', 'polite')
          expect(region).toHaveTextContent('')
          expect(form.offsetHeight).toBe(button.offsetHeight)

          $result('Wrong password')

          expect(region).toHaveTextContent('Wrong password')
          expect(form.offsetHeight).toBeGreaterThan(button.offsetHeight + 10)
        })

        it('should show nothing while the form is busy, and the same words anew after it', () => {
          const $busy = signal(false)

          render(Form({
            busy: $busy
          })(
            FormResult({
              'data-testid': 'result'
            })(
              p()('Wrong password')
            )
          ))

          const words = screen.getByText('Wrong password')

          vi.useFakeTimers()
          $busy(true)

          expect(screen.getByTestId('result').matches(':empty')).toBe(true)

          vi.runOnlyPendingTimers()
          $busy(false)

          // Not the element from before: a live region tells of what comes into it
          expect(screen.getByText('Wrong password')).not.toBe(words)
        })

        it('should keep the words back for a moment after an answer that comes at once', () => {
          const $busy = signal(false)

          render(Form({
            busy: $busy
          })(
            FormResult({
              'data-testid': 'result'
            })(
              'No network'
            )
          ))

          const result = screen.getByTestId('result')

          vi.useFakeTimers()
          $busy(true)
          $busy(false)

          expect(result.matches(':empty')).toBe(true)

          vi.runOnlyPendingTimers()

          expect(result).toHaveTextContent('No network')
        })

        it('should come into view, and stay where it is as the page opens', async () => {
          const $busy = signal(false)

          render(Form({
            busy: $busy,
            style: {
              blockSize: '100px',
              overflow: 'auto'
            },
            'aria-label': 'Sign in'
          })(
            div({
              style: {
                blockSize: '500px'
              }
            }),
            FormResult()('Wrong password')
          ))

          const form = screen.getByRole('form')

          await waitFor(() => expect(screen.getByText('Wrong password')).toBeInTheDocument())

          expect(form.scrollTop).toBe(0)

          $busy(true)
          $busy(false)

          await waitFor(() => expect(form.scrollTop).toBe(form.scrollHeight - form.clientHeight))
        })

        it('should give its element the props and `ref`', () => {
          const ref = vi.fn()

          render(Form()(
            FormResult({
              class: 'result',
              ref,
              'aria-live': 'assertive',
              'data-testid': 'result'
            })
          ))

          const result = screen.getByTestId('result')

          expect(result).toHaveClass('result')
          expect(result).toHaveAttribute('aria-live', 'assertive')
          expect(ref).toHaveBeenCalledExactlyOnceWith(result)
        })
      })
    })
  })
})
