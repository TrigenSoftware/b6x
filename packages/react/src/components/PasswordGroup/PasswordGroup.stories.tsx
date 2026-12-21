import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  fn,
  userEvent
} from 'storybook/test'
import { useTextState } from '../../hooks/index.ts'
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
} from './PasswordGroup.tsx'

const MIN_LENGTH = 8
const meta = {
  title: 'Components/PasswordGroup',
  component: PasswordGroup,
  parameters: {
    layout: 'centered',
    controls: {
      include: ['busy', 'disabled']
    }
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
    disabled: false,
    shownLabel: 'Your password is visible',
    hiddenLabel: 'Your password is hidden',
    toggle: (
      <PasswordToggle
        showText='Show'
        hideText='Hide'
        showLabel='Show password'
        hideLabel='Hide password'
      />
    )
  },
  // The room for the toggle is a padding of the input, the application's
  render: props => (
    <PasswordGroup {...props}>
      <PasswordInput
        style={{
          paddingInlineEnd: 56
        }}
        autoComplete='current-password'
        defaultValue='correct horse battery staple'
        aria-label='Password'
      />
    </PasswordGroup>
  )
} satisfies Meta<typeof PasswordGroup>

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
  render: function Render(props) {
    const [password, , passwordProps] = useTextState('horse')
    const invalid = password.length < MIN_LENGTH

    return (
      <Form onSubmit={fn(event => event.preventDefault())}>
        <FormField
          id='password'
          invalid={invalid}
        >
          <FormLabel>New password</FormLabel>
          <FormControl
            as={PasswordGroup}
            {...props}
          >
            <PasswordInput
              style={{
                paddingInlineEnd: 56
              }}
              name='password'
              autoComplete='new-password'
              {...passwordProps}
            />
          </FormControl>
          <FormHint>8 characters at least</FormHint>
          <FormMessage>
            {invalid && 'Too short'}
          </FormMessage>
        </FormField>
        <FormButton
          as={Button}
          type='submit'
        >
          Save
        </FormButton>
      </Form>
    )
  }
}
