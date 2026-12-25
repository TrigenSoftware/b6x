import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  computed,
  signal
} from 'nanoviews/store'
import {
  fn,
  userEvent
} from 'storybook/test'
import { if_ } from 'nanoviews'
import { Button } from '../Button/index.ts'
import {
  Form,
  FormButton,
  FormControl,
  FormField,
  FormHint,
  FormLabel,
  FormMessage
} from '../Form/index.ts'
import {
  PasswordGroup,
  PasswordInput,
  PasswordToggle
} from './PasswordGroup.ts'

const MIN_LENGTH = 8
const meta: Meta<{
  busy: boolean
  disabled: boolean
}> = {
  title: 'Components/PasswordGroup',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    busy: {
      control: 'boolean'
    },
    disabled: {
      control: 'boolean'
    }
  },
  args: {
    busy: false,
    disabled: false
  },
  // The room for the toggle is a padding of the input, the application's
  render: props => (
    PasswordGroup({
      ...props,
      shownLabel: 'Your password is visible',
      hiddenLabel: 'Your password is hidden',
      toggle: PasswordToggle({
        showText: 'Show',
        hideText: 'Hide',
        showLabel: 'Show password',
        hideLabel: 'Hide password'
      })
    })(
      PasswordInput({
        style: {
          paddingInlineEnd: '56px'
        },
        autoComplete: 'current-password',
        defaultValue: 'correct horse battery staple',
        'aria-label': 'Password'
      })
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** A press of the toggle, which leaves focus in the input, shows the password and says so */
export const Shown: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'))
  }
}

/** Its form is in flight: the input and the toggle keep focus and refuse a change */
export const Busy: Story = {
  args: {
    busy: true
  }
}

export const Disabled: Story = {
  args: {
    disabled: true
  }
}

/** The group takes what is about it as a whole from its form, and the input the value. Sent, the password hides */
export const InForm: Story = {
  render: (props) => {
    const $password = signal('horse')
    const $invalid = computed(() => $password().length < MIN_LENGTH)

    return (
      Form({
        onSubmit: fn(event => event.preventDefault())
      })(
        FormField({
          id: 'password',
          invalid: $invalid
        })(
          FormLabel()('New password'),
          FormControl({
            as: PasswordGroup,
            ...props,
            shownLabel: 'Your password is visible',
            hiddenLabel: 'Your password is hidden',
            toggle: PasswordToggle({
              showText: 'Show',
              hideText: 'Hide',
              showLabel: 'Show password',
              hideLabel: 'Hide password'
            })
          })(
            PasswordInput({
              style: {
                paddingInlineEnd: '56px'
              },
              name: 'password',
              autoComplete: 'new-password',
              value: $password
            })
          ),
          FormHint()('8 characters at least'),
          FormMessage()(
            if_($invalid)(() => 'Too short')
          )
        ),
        FormButton({
          as: Button,
          type: 'submit'
        })(
          'Save'
        )
      )
    )
  }
}
