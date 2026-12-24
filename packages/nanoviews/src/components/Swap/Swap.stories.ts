import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  signal,
  when
} from 'nanoviews/store'
import {
  component$,
  fragment,
  p,
  style,
  if_
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import {
  type SwapProps,
  Swap,
  SwapPlaceholder
} from './Swap.ts'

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
const PlantsRender = component$(({
  loaded,
  onLoad,
  ...props
}: SwapProps & {
  loaded: boolean
  onLoad(): void
}) => {
  const $loaded = signal(loaded)

  return fragment(
    style()(STYLES),
    Swap(props)(
      SwapPlaceholder({
        class: 'shape'
      }),
      if_($loaded)(
        () => p()('Basil, mint and thyme')
      )
    ),
    Button({
      onClick() {
        $loaded(!$loaded())
        onLoad()
      }
    })(
      when($loaded, 'Load again', 'Load')
    )
  )
})
const meta: Meta<{
  class: string
  loaded: boolean
  onLoad(): void
}> = {
  title: 'Components/Swap',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    loaded: {
      control: false
    }
  },
  args: {
    class: '',
    loaded: false,
    onLoad: fn()
  },
  render: ({
    loaded,
    ...props
  }) => PlantsRender({
    ...props,
    loaded: loaded()
  })
}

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
    class: 'fading'
  }
}
