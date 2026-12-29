import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  useRef,
  useState
} from 'react'
import { fn } from 'storybook/test'
import { Button } from '../Button/index.ts'
import {
  Form,
  FormControl,
  FormField,
  FormHint,
  FormLabel
} from '../Form/index.ts'
import { Status } from '../Status/index.ts'
import {
  Combobox,
  ComboboxInput,
  ComboboxList,
  ComboboxOption,
  ComboboxPopover
} from './Combobox.tsx'

// The application draws the option that is highlighted, and says how much of a long list is seen
const STYLES = `
  .options {
    max-block-size: min(160px, var(--comboboxSizeRoom));
  }

  .options [aria-selected=true] {
    background: Highlight;
    color: HighlightText;
  }
`
const PLANTS = [
  'Aloe',
  'Basil',
  'Bay laurel',
  'Begonia',
  'Cactus',
  'Chives',
  'Dill',
  'Fern',
  'Ficus',
  'Mint',
  'Thyme'
]

function find(text: string) {
  return PLANTS.filter(plant => plant.toLowerCase().includes(text.trim().toLowerCase()))
}

const meta = {
  title: 'Components/Combobox',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    autoHighlight: {
      control: 'boolean'
    }
  },
  args: {
    autoHighlight: false,
    onClose: fn()
  },
  render: function Render({
    autoHighlight,
    onClose
  }) {
    const [text, setText] = useState('')
    const matches = find(text)

    return (
      <>
        <style>
          {STYLES}
        </style>
        <Combobox autoHighlight={autoHighlight}>
          <ComboboxInput
            value={text}
            onChange={event => setText(event.target.value)}
            aria-label='Plant'
          />
          {matches.length > 0 && (
            <ComboboxPopover
              className='options'
              onClose={onClose}
            >
              <ComboboxList aria-label='Plants'>
                {matches.map(plant => (
                  <ComboboxOption
                    key={plant}
                    onClick={() => setText(plant)}
                  >
                    {plant}
                  </ComboboxOption>
                ))}
              </ComboboxList>
            </ComboboxPopover>
          )}
        </Combobox>
      </>
    )
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'b')
  }
} satisfies Meta<{
  autoHighlight: boolean
  onClose(): void
}>

export default meta

type Story = StoryObj<typeof meta>

/** Any text will do: none of the options is highlighted until the arrows or the mouse go to one */
export const Default: Story = {}

/** The value comes from the list alone: Enter takes the first option */
export const AutoHighlight: Story = {
  args: {
    autoHighlight: true
  }
}

/** The arrow up opens it on the last option, which is scrolled to */
export const Last: Story = {
  play: async ({
    canvas,
    userEvent
  }) => {
    canvas.getByRole('combobox').focus()
    await userEvent.keyboard('{ArrowUp}')
  }
}

/** No room under its field: the list opens over it, and stays there as the options become fewer */
export const InCorner: Story = {
  decorators: [
    Story => (
      <div
        style={{
          position: 'fixed',
          insetBlockEnd: 16,
          insetInlineEnd: 16
        }}
      >
        <Story/>
      </div>
    )
  ]
}

/** The next options are on their way: those of the former text stay, and none of them is highlighted */
export const Searching: Story = {
  args: {
    autoHighlight: true
  },
  render: ({
    autoHighlight,
    onClose
  }) => (
    <Combobox autoHighlight={autoHighlight}>
      <ComboboxInput aria-label='Plant'/>
      <ComboboxPopover onClose={onClose}>
        <Status>Searching…</Status>
        <ComboboxList
          aria-label='Plants'
          aria-busy
        >
          <ComboboxOption>Basil</ComboboxOption>
          <ComboboxOption>Bay laurel</ComboboxOption>
        </ComboboxList>
      </ComboboxPopover>
    </Combobox>
  )
}

/** Nothing is found: words in place of the options */
export const Empty: Story = {
  render: ({ onClose }) => (
    <Combobox>
      <ComboboxInput aria-label='Plant'/>
      <ComboboxPopover onClose={onClose}>
        <Status>Nothing found</Status>
      </ComboboxPopover>
    </Combobox>
  )
}

/** Groups with a name of their own, an option with more on it, and one that is disabled */
export const Groups: Story = {
  render: ({ onClose }) => (
    <>
      <style>
        {STYLES}
      </style>
      <Combobox>
        <ComboboxInput aria-label='Plant'/>
        <ComboboxPopover
          className='options'
          onClose={onClose}
        >
          <ComboboxList aria-label='Plants'>
            <div
              role='group'
              aria-label='Herbs'
            >
              <ComboboxOption end='Annual'>Basil</ComboboxOption>
              <ComboboxOption end='Perennial'>Mint</ComboboxOption>
            </div>
            <div
              role='group'
              aria-label='Trees'
            >
              <ComboboxOption disabled>Bay laurel</ComboboxOption>
              <ComboboxOption>Ficus</ComboboxOption>
            </div>
          </ComboboxList>
        </ComboboxPopover>
      </Combobox>
    </>
  )
}

/** A button of the application opens the list by a press on the field: on a phone the keyboard stays down */
export const ByButton: Story = {
  render: function Render({ onClose }) {
    const fieldRef = useRef<HTMLInputElement>(null)

    return (
      <>
        <Combobox>
          <ComboboxInput
            ref={fieldRef}
            aria-label='Plant'
          />
          <ComboboxPopover onClose={onClose}>
            <ComboboxList aria-label='Plants'>
              <ComboboxOption>Basil</ComboboxOption>
              <ComboboxOption>Begonia</ComboboxOption>
            </ComboboxList>
          </ComboboxPopover>
        </Combobox>
        <Button onClick={() => fieldRef.current!.click()}>Show my plants</Button>
      </>
    )
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByRole('button'))
  }
}

/** The field of a form: its label and its hint are those of its `FormField` */
export const InForm: Story = {
  render: ({ onClose }) => (
    <Form>
      <FormField>
        <FormLabel>Plant</FormLabel>
        <Combobox>
          <FormControl as={ComboboxInput}/>
          <ComboboxPopover onClose={onClose}>
            <ComboboxList aria-label='Plants'>
              <ComboboxOption>Basil</ComboboxOption>
              <ComboboxOption>Begonia</ComboboxOption>
            </ComboboxList>
          </ComboboxPopover>
        </Combobox>
        <FormHint>As it says on the pot</FormHint>
      </FormField>
    </Form>
  )
}
