import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { signal } from 'nanoviews/store'
import {
  fragment,
  label,
  option,
  span,
  style,
  if_
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { Select } from '../Select/index.ts'
import { TextInput } from '../TextInput/index.ts'
import { InputGroup } from './InputGroup.ts'

// The words are as wide as they are in each language, so they stand beside the field. The row is the application's
const ROW = `
  .row {
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 8px;
  }

  .row > input {
    grid-column: 2;
  }

  .row > [data-part=end] {
    grid-column: 3;
  }
`
const meta: Meta = {
  title: 'Components/InputGroup',
  parameters: {
    layout: 'centered'
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** A press on the sign lands in the field. The room for it is a padding of the field, the application's */
export const Start: Story = {
  render: () => (
    InputGroup({
      start: span({
        'aria-hidden': 'true'
      })(
        '@'
      )
    })(
      TextInput({
        style: {
          paddingInlineStart: '20px'
        },
        'aria-label': 'Username'
      })
    )
  )
}

/** A unit, which the name of the field says too */
export const End: Story = {
  render: () => (
    InputGroup({
      end: span({
        'aria-hidden': 'true'
      })(
        'kg'
      )
    })(
      TextInput({
        style: {
          paddingInlineEnd: '24px'
        },
        inputMode: 'decimal',
        'aria-label': 'Weight, kg'
      })
    )
  )
}

/** An arrow of the application's own in place of the browser's: a press on it opens the list */
export const Arrow: Story = {
  render: () => (
    InputGroup({
      end: span({
        'aria-hidden': 'true'
      })(
        '▾'
      )
    })(
      Select({
        style: {
          appearance: 'none',
          paddingInlineEnd: '20px'
        },
        'aria-label': 'Sort by'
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
        ),
        option({
          value: 'name'
        })(
          'By name'
        )
      )
    )
  )
}

/** Its words name the field, and a press on them leads into it. In focus, the field stays so */
export const Label: Story = {
  render: () => (
    fragment(
      style()(ROW),
      InputGroup({
        class: 'row',
        as: label,
        start: 'Water every',
        end: 'days'
      })(
        TextInput({
          size: 4,
          inputMode: 'numeric',
          defaultValue: '7'
        })
      )
    )
  )
}

/** A button takes its own press. It goes with the text, so it gives focus to the field first */
export const Clear: Story = {
  render: () => {
    const $field = signal<HTMLInputElement | null>(null)
    const $search = signal('tomato')

    return (
      InputGroup({
        end: if_($search)(() => (
          Button({
            'aria-label': 'Clear',
            onClick() {
              $field()?.focus()
              $search('')
            }
          })(
            '×'
          )
        ))
      })(
        TextInput({
          ref: $field,
          style: {
            paddingInlineEnd: '28px'
          },
          'aria-label': 'Search',
          value: $search
        })
      )
    )
  }
}
