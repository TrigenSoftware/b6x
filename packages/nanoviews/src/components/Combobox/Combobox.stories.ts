import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  computed,
  signal
} from 'nanoviews/store'
import {
  div,
  fragment,
  style,
  for_,
  if_
} from 'nanoviews'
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
} from './Combobox.ts'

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

const meta: Meta<{
  autoHighlight: boolean
  onClose(): void
}> = {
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
  render: ({
    autoHighlight,
    onClose
  }) => {
    const $text = signal('')
    const $matches = computed(() => find($text()))

    return (
      fragment(
        style()(STYLES),
        Combobox({
          autoHighlight
        })(
          ComboboxInput({
            value: $text,
            'aria-label': 'Plant'
          }),
          if_(() => $matches().length > 0)(() => (
            ComboboxPopover({
              class: 'options',
              onClose
            })(
              ComboboxList({
                'aria-label': 'Plants'
              })(
                for_($matches, plant => plant)($plant => (
                  ComboboxOption({
                    onClick() {
                      $text($plant())
                    }
                  })(
                    $plant
                  )
                ))
              )
            )
          ))
        )
      )
    )
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'b')
  }
}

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
    story => (
      div({
        style: {
          position: 'fixed',
          insetBlockEnd: '16px',
          insetInlineEnd: '16px'
        }
      })(
        story()
      )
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
    Combobox({
      autoHighlight
    })(
      ComboboxInput({
        'aria-label': 'Plant'
      }),
      ComboboxPopover({
        onClose
      })(
        Status()('Searching…'),
        ComboboxList({
          'aria-label': 'Plants',
          'aria-busy': true
        })(
          ComboboxOption()('Basil'),
          ComboboxOption()('Bay laurel')
        )
      )
    )
  )
}

/** Nothing is found: words in place of the options */
export const Empty: Story = {
  render: ({ onClose }) => (
    Combobox()(
      ComboboxInput({
        'aria-label': 'Plant'
      }),
      ComboboxPopover({
        onClose
      })(
        Status()('Nothing found')
      )
    )
  )
}

/** Groups with a name of their own, an option with more on it, and one that is disabled */
export const Groups: Story = {
  render: ({ onClose }) => (
    fragment(
      style()(STYLES),
      Combobox()(
        ComboboxInput({
          'aria-label': 'Plant'
        }),
        ComboboxPopover({
          class: 'options',
          onClose
        })(
          ComboboxList({
            'aria-label': 'Plants'
          })(
            div({
              role: 'group',
              'aria-label': 'Herbs'
            })(
              ComboboxOption({
                end: 'Annual'
              })(
                'Basil'
              ),
              ComboboxOption({
                end: 'Perennial'
              })(
                'Mint'
              )
            ),
            div({
              role: 'group',
              'aria-label': 'Trees'
            })(
              ComboboxOption({
                disabled: true
              })(
                'Bay laurel'
              ),
              ComboboxOption()('Ficus')
            )
          )
        )
      )
    )
  )
}

/** A button of the application opens the list by a press on the field: on a phone the keyboard stays down */
export const ByButton: Story = {
  render: ({ onClose }) => {
    const $field = signal<HTMLInputElement | null>(null)

    return (
      fragment(
        Combobox()(
          ComboboxInput({
            ref: $field,
            'aria-label': 'Plant'
          }),
          ComboboxPopover({
            onClose
          })(
            ComboboxList({
              'aria-label': 'Plants'
            })(
              ComboboxOption()('Basil'),
              ComboboxOption()('Begonia')
            )
          )
        ),
        Button({
          onClick() {
            $field()!.click()
          }
        })(
          'Show my plants'
        )
      )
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
    Form()(
      FormField()(
        FormLabel()('Plant'),
        Combobox()(
          FormControl({
            as: ComboboxInput
          }),
          ComboboxPopover({
            onClose
          })(
            ComboboxList({
              'aria-label': 'Plants'
            })(
              ComboboxOption()('Basil'),
              ComboboxOption()('Begonia')
            )
          )
        ),
        FormHint()('As it says on the pot')
      )
    )
  )
}
