import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useRef } from 'react'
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
  FormMessage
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

/** The message is read with the field, after its hint. What marks the field is its own `aria-invalid` */
export const Invalid: Story = {
  render: props => (
    <Form {...props}>
      <FormField id='email'>
        <FormLabel>Email</FormLabel>
        <FormControl
          as={TextInput}
          type='email'
          defaultValue='anna'
          aria-invalid
        />
        <FormHint>Only to sign in</FormHint>
        <FormMessage>An email has an @ in it</FormMessage>
      </FormField>
    </Form>
  )
}

/** One question for a few controls: its hint and its message are read with each of them */
export const Fieldset: Story = {
  render: function Render(props) {
    const [plants, , plantsProps] = useCheckboxState(false)
    const [news, , newsProps] = useCheckboxState(false)

    return (
      <Form {...props}>
        <FormFieldset id='letters'>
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

/** A press on Clear leaves the field in focus, so it is not checked as if it were left */
export const WithInputGroup: Story = {
  render: function Render(props) {
    const fieldRef = useRef<HTMLInputElement>(null)
    const [city, setCity, cityProps] = useTextState('Lisbon')

    return (
      <Form {...props}>
        <FormField id='city'>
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
