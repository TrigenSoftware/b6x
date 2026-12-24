import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../Button/index.ts'
import {
  type SwapProps,
  Swap,
  SwapPlaceholder
} from './Swap.tsx'

// The application draws the shape, and the way of one into the other
const STYLES = `
  .shape {
    inline-size: 240px;
    block-size: 96px;
    background: repeating-linear-gradient(#ddd 0 16px, transparent 16px 32px);
  }

  .fading > * {
    transition: opacity 0.4s, visibility 0.4s;

    @starting-style {
      opacity: 0;
    }
  }

  .fading > .shape:has(+ :not(template)) {
    opacity: 0;
  }
`

function PlantsRender({
  loaded: initial,
  onLoad,
  ...props
}: Omit<SwapProps, 'children'> & {
  loaded: boolean
  onLoad(): void
}) {
  const [loaded, setLoaded] = useState(initial)

  return (
    <>
      <style>
        {STYLES}
      </style>
      <Swap {...props}>
        <SwapPlaceholder className='shape'/>
        {loaded && <p>Basil, mint and thyme</p>}
      </Swap>
      <Button
        onClick={() => {
          setLoaded(!loaded)
          onLoad()
        }}
      >
        {loaded ? 'Load again' : 'Load'}
      </Button>
    </>
  )
}

const meta = {
  title: 'Components/Swap',
  component: PlantsRender,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    loaded: {
      control: false
    }
  },
  args: {
    className: '',
    loaded: false,
    onLoad: fn()
  }
} satisfies Meta<typeof PlantsRender>

export default meta

type Story = StoryObj<typeof meta>

/** Until the plants come their shape is seen */
export const Default: Story = {}

/** They have taken its place, and the button under them stays where it was */
export const Loaded: Story = {
  args: {
    loaded: true
  }
}

/** One goes into the other by the transitions of the application: the shape stays to fade */
export const Fade: Story = {
  args: {
    className: 'fading'
  }
}
