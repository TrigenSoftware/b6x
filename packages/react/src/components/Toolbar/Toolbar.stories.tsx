import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../Button/index.ts'
import { RangeInput } from '../RangeInput/index.ts'
import { Toolbar } from './Toolbar.tsx'

// The look is the application's: a row or a column, and which tool is on
const STYLES = `
  .tools {
    display: flex;
    gap: 4px;
  }

  .tools[aria-orientation=vertical] {
    flex-direction: column;
  }

  .tools > [aria-pressed=true] {
    background: Highlight;
    color: HighlightText;
  }
`
const meta = {
  title: 'Components/Toolbar',
  component: Toolbar,
  parameters: {
    layout: 'centered'
  },
  args: {
    className: 'tools',
    'aria-label': 'Photo'
  },
  render: function Render(props) {
    const [turns, setTurns] = useState(0)
    const [mirrored, setMirrored] = useState(false)

    return (
      <>
        <style>
          {STYLES}
        </style>
        <Toolbar {...props}>
          <Button onClick={() => setTurns(turns + 1)}>Rotate</Button>
          <Button
            onClick={() => setMirrored(!mirrored)}
            aria-pressed={mirrored}
          >
            Mirror
          </Button>
          <Button
            disabled={!turns}
            onClick={() => setTurns(turns - 1)}
          >
            Rotate back
          </Button>
          <Button>Crop</Button>
        </Toolbar>
      </>
    )
  }
} satisfies Meta<typeof Toolbar>

export default meta

type Story = StoryObj<typeof meta>

/** The arrows pass over "Rotate back" while it is disabled. Its last press disables it, and focus goes on to "Crop" */
export const Default: Story = {}

/** The arrows up and down go from one to the other */
export const Column: Story = {
  args: {
    'aria-orientation': 'vertical'
  }
}

/** The range takes the arrows itself: it has a stop of Tab of its own, and from the buttons they pass over it */
export const WithRange: Story = {
  args: {
    'aria-label': 'Zoom'
  },
  render: function Render(props) {
    const [zoom, setZoom] = useState(100)

    return (
      <>
        <style>
          {STYLES}
        </style>
        <Toolbar {...props}>
          <Button
            disabled={zoom === 50}
            onClick={() => setZoom(zoom - 25)}
          >
            Zoom out
          </Button>
          <RangeInput
            min={50}
            max={200}
            step={25}
            value={zoom}
            onChange={event => setZoom(event.currentTarget.valueAsNumber)}
            aria-label='Zoom'
            aria-valuetext={`${zoom}%`}
          />
          <Button
            disabled={zoom === 200}
            onClick={() => setZoom(zoom + 25)}
          >
            Zoom in
          </Button>
          <Button onClick={() => setZoom(100)}>Fit</Button>
        </Toolbar>
      </>
    )
  }
}
