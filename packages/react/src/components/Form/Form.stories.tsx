import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  useRef,
  useState
} from 'react'
import { fn } from 'storybook/test'
import {
  useCheckboxState,
  useTextState
} from '../../hooks/index.ts'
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
} from './Form.tsx'

const meta = {
  title: 'Components/Form',
  component: Form,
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
    <Form
      busy={busy}
      {...props}
    >
      <FormField id='email'>
        <FormLabel>Email</FormLabel>
        <FormControl
          as={TextInput}
          type='email'
          defaultValue='anna@example.com'
        />
        <FormHint>Only to sign in</FormHint>
        <FormMessage/>
      </FormField>
      <Button>Cancel</Button>
      <FormButton
        as={Button}
        type='submit'
      >
        Save
      </FormButton>
      <VisuallyHidden as={Status}>
        {busy && 'Saving…'}
      </VisuallyHidden>
    </Form>
  )
} satisfies Meta<typeof Form>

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
    <Form {...props}>
      <FormField
        id='email'
        invalid
      >
        <FormLabel>Email</FormLabel>
        <FormControl
          as={TextInput}
          type='email'
          defaultValue='anna'
        />
        <FormHint>Only to sign in</FormHint>
        <FormMessage>An email has an @ in it</FormMessage>
      </FormField>
    </Form>
  )
}

/** Left, the field has an error in place of the offer. A press on Use it leaves focus in the field, so it is not lost to that */
export const WithButtonInMessage: Story = {
  render: function Render(props) {
    const fieldRef = useRef<HTMLInputElement>(null)
    const [email, setEmail] = useState('anna@exmaple.com')
    const [error, setError] = useState('')
    const misspelled = email.endsWith('@exmaple.com')

    return (
      <Form {...props}>
        <FormField
          id='email'
          invalid={Boolean(error)}
          onBlur={({ currentTarget, relatedTarget }) => {
            // Not as the keyboard goes to the button, which is a part of the field
            if (!currentTarget.contains(relatedTarget) && misspelled) {
              setError('There is no exmaple.com')
            }
          }}
        >
          <FormLabel>Email</FormLabel>
          <FormControl
            ref={fieldRef}
            as={TextInput}
            type='email'
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setError('')
            }}
          />
          <FormMessage>
            {error || (misspelled && (
              <>
                Did you mean example.com?
                {' '}
                <FormButton
                  as={Button}
                  onClick={() => {
                    fieldRef.current?.focus()
                    setEmail('anna@example.com')
                  }}
                >
                  Use it
                </FormButton>
              </>
            ))}
          </FormMessage>
        </FormField>
      </Form>
    )
  }
}

/** Each press of Sign in is refused: the refusal goes while the form is busy, and comes into view again */
export const Refused: Story = {
  render: function Render({ onSubmit, ...props }) {
    const [busy, setBusy] = useState(false)
    const [refused, setRefused] = useState(false)

    return (
      <Form
        {...props}
        busy={busy}
        // Lower than what is in it, once the refusal has come
        style={{
          display: 'grid',
          gap: 12,
          blockSize: 70,
          overflow: 'auto'
        }}
        onSubmit={(event) => {
          onSubmit?.(event)
          setBusy(true)
          setTimeout(() => {
            setBusy(false)
            setRefused(true)
          }, 500)
        }}
      >
        <FormField>
          <FormLabel>Password</FormLabel>
          <FormControl
            as={TextInput}
            type='password'
          />
        </FormField>
        <FormButton
          as={Button}
          type='submit'
        >
          Sign in
        </FormButton>
        <FormResult>
          {refused && 'Wrong password'}
        </FormResult>
      </Form>
    )
  }
}

/** Each press of Record is refused: the words come into view and are announced again, and nothing is invalid */
export const WithRefusal: Story = {
  render: function Render(props) {
    const [refused, setRefused] = useState<Error>()

    return (
      <Form {...props}>
        <FormFieldset id='note'>
          <legend>Voice note</legend>
          <Button onClick={() => setRefused(new Error('No microphone'))}>Record</Button>
          <FormMessage>
            {refused && <FormRefusal of={refused}>Let the page use the microphone</FormRefusal>}
          </FormMessage>
        </FormFieldset>
      </Form>
    )
  }
}

/** One question for a few controls: its hint and its message are read with each of them */
export const Fieldset: Story = {
  render: function Render(props) {
    const [plantsProps, plants] = useCheckboxState(false)
    const [newsProps, news] = useCheckboxState(false)

    return (
      <Form {...props}>
        <FormFieldset
          id='letters'
          invalid={!plants && !news}
        >
          <legend>Letters</legend>
          <FormHint>Once a week at most</FormHint>
          <label>
            <FormControl
              as={Checkbox}
              {...plantsProps}
            />
            {' '}
            Plants to water
          </label>
          <label>
            <FormControl
              as={Checkbox}
              {...newsProps}
            />
            {' '}
            News
          </label>
          <FormMessage>
            {!plants && !news && 'Choose one at least'}
          </FormMessage>
        </FormFieldset>
      </Form>
    )
  }
}

/** A question of a few fields: each input is read with the hint and the message of its fieldset too */
export const FieldsInFieldset: Story = {
  render: props => (
    <Form {...props}>
      <FormFieldset
        id='name'
        invalid
      >
        <legend>Name</legend>
        <FormHint>As in the passport</FormHint>
        <FormField id='first'>
          <FormLabel>First name</FormLabel>
          <FormControl as={TextInput}/>
        </FormField>
        <FormField id='last'>
          <FormLabel>Last name</FormLabel>
          <FormControl as={TextInput}/>
        </FormField>
        <FormMessage>Fill in both</FormMessage>
      </FormFieldset>
    </Form>
  )
}

/** A press on Clear leaves the field in focus, so it is not checked as if it were left */
export const WithInputGroup: Story = {
  render: function Render(props) {
    const fieldRef = useRef<HTMLInputElement>(null)
    const [cityProps, city, setCity] = useTextState('Lisbon')

    return (
      <Form {...props}>
        <FormField
          id='city'
          invalid={!city}
        >
          <FormLabel>City</FormLabel>
          <InputGroup
            end={city && (
              <FormButton
                as={Button}
                aria-label='Clear'
                onClick={() => {
                  fieldRef.current?.focus()
                  setCity('')
                }}
              >
                ×
              </FormButton>
            )}
          >
            <FormControl
              ref={fieldRef}
              style={{
                paddingInlineEnd: 28
              }}
              as={TextInput}
              {...cityProps}
            />
          </InputGroup>
          <FormMessage>
            {!city && 'Where is the garden?'}
          </FormMessage>
        </FormField>
      </Form>
    )
  }
}
