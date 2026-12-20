import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { signal } from 'nanoviews/store'
import { fn } from 'storybook/test'
import {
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
  FormMessage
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
      })('Save'),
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

/** The message is read with the field, after its hint. What marks the field is its own `aria-invalid` */
export const Invalid: Story = {
  render: props => (
    Form(props)(
      FormField({
        id: 'email'
      })(
        FormLabel()('Email'),
        FormControl({
          as: TextInput,
          type: 'email',
          defaultValue: 'anna',
          'aria-invalid': true
        }),
        FormHint()('Only to sign in'),
        FormMessage()('An email has an @ in it')
      )
    )
  )
}

/** One question for a few controls: its hint and its message are read with each of them */
export const Fieldset: Story = {
  render: (props) => {
    const $plants = signal(false)
    const $news = signal(false)

    return (
      Form(props)(
        FormFieldset({
          id: 'letters'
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
            if_(() => !$plants() && !$news())(() => 'Choose one at least')
          )
        )
      )
    )
  }
}

/** A press on Clear leaves the field in focus, so it is not checked as if it were left */
export const WithInputGroup: Story = {
  render: (props) => {
    const $field = signal<HTMLInputElement | null>(null)
    const $city = signal('Lisbon')

    return (
      Form(props)(
        FormField({
          id: 'city'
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
            if_(() => !$city())(() => 'Where is the garden?')
          )
        )
      )
    )
  }
}
