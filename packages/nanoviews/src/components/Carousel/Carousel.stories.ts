import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  fragment,
  img,
  style
} from 'nanoviews'
import { PHOTOS } from '../../shared/photo.mock.ts'
import { Button } from '../Button/index.ts'
import { Status } from '../Status/index.ts'
import { Carousel } from './Carousel.ts'

const LAST = PHOTOS.length - 1
// The look is the application's: its size, its motion, and no scrollbar under the pages
const PHOTOS_ROW = `
  .row {
    box-sizing: border-box;
    margin-block-end: 8px;
    inline-size: min(480px, calc(100vw - 32px));
    scroll-behavior: smooth;
    scrollbar-width: none;
  }

  .row img {
    display: block;
    inline-size: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
  }

  @media (prefers-reduced-motion: reduce) {
    .row {
      scroll-behavior: auto;
    }
  }
`
// A page is as wide as the carousel less its padding
const PEEKING = `
  .peeking {
    gap: 8px;
    padding-inline: 32px;
  }
`
const meta: Meta<{
  class: string
  dir?: 'rtl'
  'aria-label': string
  index: number
  onTurn(index: number): void
}> = {
  title: 'Components/Carousel',
  parameters: {
    layout: 'centered'
  },
  args: {
    class: 'row',
    'aria-label': 'Photos of herbs',
    index: 0,
    onTurn: fn()
  },
  render: ({
    index: $index,
    onTurn,
    ...props
  }) => (
    fragment(
      style()(PHOTOS_ROW + PEEKING),
      Carousel({
        ...props,
        index: $index,
        onTurn(next) {
          onTurn(next)
          $index(next)
        }
      })(
        ...PHOTOS.map(photo => img(photo))
      ),
      Status()(() => `${$index() + 1} of ${PHOTOS.length}`),
      ' ',
      Button({
        disabled: () => $index() === 0,
        onClick() {
          $index($index() - 1)
        }
      })(
        'Previous'
      ),
      ' ',
      Button({
        disabled: () => $index() === LAST,
        onClick() {
          $index($index() + 1)
        }
      })(
        'Next'
      )
    )
  )
}

export default meta

type Story = StoryObj<typeof meta>

/** A finger, a wheel, the arrows and the buttons turn it: one swipe is one page */
export const Default: Story = {}

/** The neighbours of a page are seen at the edges, in the padding of the carousel */
export const Peeking: Story = {
  args: {
    class: 'row peeking',
    index: 1
  }
}

/** The next photo is on the left, and the arrow to the left turns to it */
export const RightToLeft: Story = {
  args: {
    dir: 'rtl'
  }
}
