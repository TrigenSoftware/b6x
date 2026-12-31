import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  computed,
  not,
  signal
} from 'nanoviews/store'
import { fn } from 'storybook/test'
import {
  fragment,
  label,
  legend,
  if_
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { Checkbox } from '../Checkbox/index.ts'
import { InputGroup } from '../InputGroup/index.ts'
import { Status } from '../Status/index.ts'
import { TextInput } from '../TextInput/index.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import {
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

const meta: Meta<{
  busy: boolean
  onSubmit(event: Event): void
}> = {
  title: 'Components/Form',
  parameters: {
    layout: 'centered',
    controls: {
      include: ['busy']
    }
  },
  argTypes: {
    busy: {
      control: 'boolean'
    }
  },
  args: {
    busy: false,
    onSubmit: fn(event => event.preventDefault())
  },
  render: ({ busy, ...props }) => (
    Form({
      busy,
      ...props
    })(
      FormField({
        id: 'email'
      })(
        FormLabel()('Email'),
        FormControl({
          as: TextInput,
          type: 'email',
          defaultValue: 'anna@example.com'
        }),
        FormHint()('Only to sign in'),
        FormMessage()
      ),
      Button()('Cancel'),
      FormButton({
        as: Button,
        type: 'submit'
      })(
        'Save'
      ),
      VisuallyHidden({
        as: Status
      })(
        if_(busy)(() => 'Saving…')
      )
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Its submit is in flight: the field and Save refuse a change and keep focus, and Cancel stays live */
export const Busy: Story = {
  args: {
    busy: true
  }
}

/** `invalid` marks the control, and the message is read with it, after the hint */
export const Invalid: Story = {
  render: props => (
    Form(props)(
      FormField({
        id: 'email',
        invalid: true
      })(
        FormLabel()('Email'),
        FormControl({
          as: TextInput,
          type: 'email',
          defaultValue: 'anna'
        }),
        FormHint()('Only to sign in'),
        FormMessage()('An email has an @ in it')
      )
    )
  )
}

/** Left, the field has an error in place of the offer. A press on Use it leaves focus in the field, so it is not lost to that */
export const WithButtonInMessage: Story = {
  render: (props) => {
    const $field = signal<HTMLInputElement | null>(null)
    const $email = signal('anna@exmaple.com')
    const $error = signal('')
    const $misspelled = computed(() => $email().endsWith('@exmaple.com'))

    return (
      Form(props)(
        FormField({
          id: 'email',
          invalid: () => Boolean($error()),
          onFocusOut({ currentTarget, relatedTarget }) {
            // Not as the keyboard goes to the button, which is a part of the field
            if (!currentTarget.contains(relatedTarget as Node | null) && $misspelled()) {
              $error('There is no exmaple.com')
            }
          }
        })(
          FormLabel()('Email'),
          FormControl({
            ref: $field,
            as: TextInput,
            type: 'email',
            value: $email,
            onInput() {
              $error('')
            }
          }),
          FormMessage()(
            if_($error)(
              () => $error,
              () => if_($misspelled)(
                () => fragment(
                  'Did you mean example.com? ',
                  FormButton({
                    as: Button,
                    onClick() {
                      $field()?.focus()
                      $email('anna@example.com')
                    }
                  })(
                    'Use it'
                  )
                )
              )
            )
          )
        )
      )
    )
  }
}

/** Each press of Sign in is refused: the refusal goes while the form is busy, and comes into view again */
export const Refused: Story = {
  render: ({ onSubmit, ...props }) => {
    const $busy = signal(false)
    const $refused = signal(false)

    return (
      Form({
        ...props,
        busy: $busy,
        // Lower than what is in it, once the refusal has come
        style: {
          display: 'grid',
          gap: '12px',
          blockSize: '70px',
          overflow: 'auto'
        },
        onSubmit(event) {
          onSubmit(event)
          $busy(true)
          setTimeout(() => {
            $refused(true)
            $busy(false)
          }, 500)
        }
      })(
        FormField()(
          FormLabel()('Password'),
          FormControl({
            as: TextInput,
            type: 'password'
          })
        ),
        FormButton({
          as: Button,
          type: 'submit'
        })(
          'Sign in'
        ),
        FormResult()(
          if_($refused)(() => 'Wrong password')
        )
      )
    )
  }
}

/** Each press of Record is refused: the words come into view and are announced again, and nothing is invalid */
export const WithRefusal: Story = {
  render: (props) => {
    const $refused = signal<Error>()

    return (
      Form(props)(
        FormFieldset({
          id: 'note'
        })(
          legend()('Voice note'),
          Button({
            onClick() {
              $refused(new Error('No microphone'))
            }
          })(
            'Record'
          ),
          FormMessage()(
            if_($refused)($error => (
              FormRefusal({
                of: $error
              })(
                'Let the page use the microphone'
              )
            ))
          )
        )
      )
    )
  }
}

/** One question for a few controls: its hint and its message are read with each of them */
export const Fieldset: Story = {
  render: (props) => {
    const $plants = signal(false)
    const $news = signal(false)
    const $invalid = computed(() => !$plants() && !$news())

    return (
      Form(props)(
        FormFieldset({
          id: 'letters',
          invalid: $invalid
        })(
          legend()('Letters'),
          FormHint()('Once a week at most'),
          label()(
            FormControl({
              as: Checkbox,
              checked: $plants
            }),
            ' Plants to water'
          ),
          label()(
            FormControl({
              as: Checkbox,
              checked: $news
            }),
            ' News'
          ),
          FormMessage()(
            if_($invalid)(() => 'Choose one at least')
          )
        )
      )
    )
  }
}

/** A question of a few fields: each input is read with the hint and the message of its fieldset too */
export const FieldsInFieldset: Story = {
  render: props => (
    Form(props)(
      FormFieldset({
        id: 'name',
        invalid: true
      })(
        legend()('Name'),
        FormHint()('As in the passport'),
        FormField({
          id: 'first'
        })(
          FormLabel()('First name'),
          FormControl({
            as: TextInput
          })
        ),
        FormField({
          id: 'last'
        })(
          FormLabel()('Last name'),
          FormControl({
            as: TextInput
          })
        ),
        FormMessage()('Fill in both')
      )
    )
  )
}

/** A press on Clear leaves the field in focus, so it is not checked as if it were left */
export const WithInputGroup: Story = {
  render: (props) => {
    const $field = signal<HTMLInputElement | null>(null)
    const $city = signal('Lisbon')
    const $invalid = not($city)

    return (
      Form(props)(
        FormField({
          id: 'city',
          invalid: $invalid
        })(
          FormLabel()('City'),
          InputGroup({
            end: if_($city)(() => (
              FormButton({
                as: Button,
                'aria-label': 'Clear',
                onClick() {
                  $field()?.focus()
                  $city('')
                }
              })(
                '×'
              )
            ))
          })(
            FormControl({
              ref: $field,
              style: {
                paddingInlineEnd: '28px'
              },
              as: TextInput,
              value: $city
            })
          ),
          FormMessage()(
            if_($invalid)(() => 'Where is the garden?')
          )
        )
      )
    )
  }
}
