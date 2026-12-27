import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useRef } from 'react'
import { useTextState } from '../../hooks/index.ts'
import { Button } from '../Button/index.ts'
import { Select } from '../Select/index.ts'
import { TextInput } from '../TextInput/index.ts'
import { InputGroup } from './InputGroup.tsx'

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
const meta = {
  title: 'Components/InputGroup',
  component: InputGroup,
  parameters: {
    layout: 'centered'
  }
} satisfies Meta<typeof InputGroup>

export default meta

type Story = StoryObj<typeof meta>

/** A press on the sign lands in the field. The room for it is a padding of the field, the application's */
export const Start: Story = {
  render: () => (
    <InputGroup start={<span aria-hidden>@</span>}>
      <TextInput
        style={{
          paddingInlineStart: 20
        }}
        aria-label='Username'
      />
    </InputGroup>
  )
}

/** A unit, which the name of the field says too */
export const End: Story = {
  render: () => (
    <InputGroup end={<span aria-hidden>kg</span>}>
      <TextInput
        style={{
          paddingInlineEnd: 24
        }}
        inputMode='decimal'
        aria-label='Weight, kg'
      />
    </InputGroup>
  )
}

/** An arrow of the application's own in place of the browser's: a press on it opens the list */
export const Arrow: Story = {
  render: () => (
    <InputGroup end={<span aria-hidden>▾</span>}>
      <Select
        style={{
          appearance: 'none',
          paddingInlineEnd: 20
        }}
        aria-label='Sort by'
      >
        <option value='new'>Newest first</option>
        <option value='old'>Oldest first</option>
        <option value='name'>By name</option>
      </Select>
    </InputGroup>
  )
}

/** Its words name the field, and a press on them leads into it. In focus, the field stays so */
export const Label: Story = {
  render: () => (
    <>
      <style>
        {ROW}
      </style>
      <InputGroup
        className='row'
        as='label'
        start='Water every'
        end='days'
      >
        <TextInput
          size={4}
          inputMode='numeric'
          defaultValue='7'
        />
      </InputGroup>
    </>
  )
}

/** A button takes its own press. It goes with the text, so it gives focus to the field first */
export const Clear: Story = {
  render: function Render() {
    const fieldRef = useRef<HTMLInputElement>(null)
    const [search, setSearch, searchProps] = useTextState('tomato')

    return (
      <InputGroup
        end={search && (
          <Button
            aria-label='Clear'
            onClick={() => {
              fieldRef.current?.focus()
              setSearch('')
            }}
          >
            ×
          </Button>
        )}
      >
        <TextInput
          ref={fieldRef}
          style={{
            paddingInlineEnd: 28
          }}
          aria-label='Search'
          {...searchProps}
        />
      </InputGroup>
    )
  }
}
