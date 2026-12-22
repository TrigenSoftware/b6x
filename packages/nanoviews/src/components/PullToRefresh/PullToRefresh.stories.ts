import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  fireEvent,
  fn
} from 'storybook/test'
import {
  signal,
  when
} from 'nanoviews/store'
import {
  effect$,
  fragment,
  h1,
  p,
  span,
  style
} from 'nanoviews'
import { touchAt } from '../../shared/touch.mock.ts'
import { Button } from '../Button/index.ts'
import { Status } from '../Status/index.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import { PullToRefresh } from './PullToRefresh.ts'

const PLANTS = [
  'Basil',
  'Chives',
  'Coriander',
  'Dill',
  'Lavender',
  'Lemon balm',
  'Marjoram',
  'Mint',
  'Oregano',
  'Parsley',
  'Rosemary',
  'Sage',
  'Tarragon',
  'Thyme'
]
// The look is the application's. Here the page gives way to an arrow, which turns over once letting go
// refreshes, and closes again by the transition of the progress
const GAP = `
  .gap {
    display: grid;
    place-content: center;
    overflow: clip;
    block-size: calc(56px * var(--pullToRefreshProgress));
    transition: 200ms ease-out;
    transition-property: --pullToRefreshProgress, min-block-size;
  }

  .gap[data-pulling=far] > span {
    rotate: 180deg;
  }

  @media (prefers-reduced-motion: reduce) {
    .gap {
      transition: none;
    }
  }
`
// At once, as the pull closes to this height, and back by the transition of the gap
const HELD = `
  .held {
    min-block-size: 56px;
    transition-property: --pullToRefreshProgress;
  }
`
const FLOATING = `
  .floating {
    position: fixed;
    z-index: 1;
    inset-block-start: -48px;
    inset-inline: 0;
    display: grid;
    place-content: center;
    margin-inline: auto;
    border-radius: 50%;
    inline-size: 40px;
    block-size: 40px;
    background: white;
    box-shadow: 0 2px 8px gray;
    translate: 0 calc(72px * var(--pullToRefreshProgress));
    transition: --pullToRefreshProgress 200ms ease-out;
  }

  .floating[data-pulling=far] > span {
    rotate: 180deg;
  }

  @media (prefers-reduced-motion: reduce) {
    .floating {
      transition: none;
    }
  }
`

// A finger that goes so far down the page, and stays there
async function hold(page: HTMLElement, down: number) {
  await fireEvent.touchStart(page, touchAt(page, 0))
  await fireEvent.touchMove(page, touchAt(page, down))
}

const meta: Meta<{
  class: string
  onRefresh(): void
}> = {
  title: 'Components/PullToRefresh',
  globals: {
    viewport: {
      value: 'mobile1',
      isRotated: false
    }
  },
  args: {
    class: 'gap',
    onRefresh: fn()
  },
  render: ({
    onRefresh,
    ...props
  }) => (
    fragment(
      style()(GAP + FLOATING),
      PullToRefresh({
        ...props,
        onRefresh
      })(
        span()('↓')
      ),
      h1()('Herbs'),
      Button({
        onClick() {
          onRefresh()
        }
      })(
        'Refresh'
      ),
      ...PLANTS.map(plant => p()(plant))
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

/** At rest there is nothing to see. A finger pulls the page down from its top, and the button does the same */
export const Default: Story = {}

/** Under a finger that is not far enough down: let go of, the page closes again */
export const Pulled: Story = {
  play: ({ canvasElement }) => hold(canvasElement, 90)
}

/** Under a finger that is far enough down: letting go refreshes */
export const Far: Story = {
  play: ({ canvasElement }) => hold(canvasElement, 170)
}

/** Over the page, which stays where it is: moved by its `translate`, it costs a heavy page nothing */
export const Floating: Story = {
  args: {
    class: 'floating'
  },
  play: ({ canvasElement }) => hold(canvasElement, 170)
}

/** Held open by the application until the answer, by a class of its own: the pull itself is over by then */
export const Refreshing: Story = {
  render: ({ onRefresh }) => {
    const $refreshing = signal(true)
    const refresh = () => {
      onRefresh()
      $refreshing(true)
    }

    // The answer of the request
    effect$(() => {
      const timer = $refreshing() ? setTimeout(() => $refreshing(false), 2000) : undefined

      return () => clearTimeout(timer)
    })

    return (
      fragment(
        style()(GAP + HELD),
        PullToRefresh({
          class: ['gap', when($refreshing, 'held')],
          onRefresh: refresh
        })(
          span()(when($refreshing, '…', '↓'))
        ),
        h1()('Herbs'),
        Button({
          busy: $refreshing,
          onClick: refresh
        })(
          'Refresh'
        ),
        VisuallyHidden({
          as: Status
        })(
          when($refreshing, 'Refreshing…')
        ),
        ...PLANTS.map(plant => p()(plant))
      )
    )
  }
}
