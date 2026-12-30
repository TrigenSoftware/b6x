import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { signal } from 'nanoviews/store'
import {
  fragment,
  h2,
  img,
  style
} from 'nanoviews'
import { requestClose } from '../../index.ts'
import { PHOTOS } from '../../shared/photo.mock.ts'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton,
  DialogHandle
} from '../Dialog/index.ts'
import { Status } from '../Status/index.ts'
import { ZoomArea } from '../ZoomArea/index.ts'
import {
  Carousel,
  LoopCarousel
} from './Carousel.ts'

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
const VIEWER = `
  .viewer {
    display: flex;
    flex-direction: column;
    margin: 0;
    border: 0;
    padding: 0;
    inline-size: 100%;
    max-inline-size: none;
    block-size: 100%;
    max-block-size: none;
    background: black;
    color: white;
    transition: 200ms ease-out;
    transition-property: opacity, translate;
  }

  .viewer[data-hiding] {
    opacity: 0;
  }

  /* It goes down by itself */
  .viewer[data-hiding=pulled] {
    opacity: 1;
  }

  @starting-style {
    .viewer[open] {
      opacity: 0;
    }
  }

  .bar {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 8px 16px;
    white-space: nowrap;
  }

  .bar > h2 {
    flex: 1;
    margin: 0;
    font-size: 1rem;
  }

  .photos {
    flex: 1;
    gap: 16px;
    min-block-size: 0;
    scroll-behavior: smooth;
    scrollbar-width: none;
  }

  .photos img {
    transition: 200ms ease-out;
    transition-property: scale, translate;
  }

  @media (prefers-reduced-motion: reduce) {
    .viewer,
    .photos img {
      transition: none;
    }

    .photos {
      scroll-behavior: auto;
    }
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

/** After the last photo comes the first one, and before the first the last, whatever turns it */
export const Loop: Story = {
  args: {
    class: 'row peeking'
  },
  render: ({
    index: $index,
    onTurn,
    ...props
  }) => (
    fragment(
      style()(PHOTOS_ROW + PEEKING),
      LoopCarousel({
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
        onClick() {
          $index(($index() + LAST) % PHOTOS.length)
        }
      })(
        'Previous'
      ),
      ' ',
      Button({
        onClick() {
          $index(($index() + 1) % PHOTOS.length)
        }
      })(
        'Next'
      )
    )
  )
}

/** Photos over the page. A finger turns them, zooms in, and pulls the viewer away. So do the keys, and Escape */
export const PhotoViewer: Story = {
  parameters: {
    layout: 'fullscreen'
  },
  render: ({ onTurn }) => {
    const $open = signal(true)
    const $index = signal(0)

    return (
      fragment(
        style()(VIEWER),
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Photos'
        ),
        Dialog({
          class: 'viewer',
          open: $open,
          onClose() {
            $open(false)
          },
          'aria-labelledby': 'photos-title'
        })(
          DialogHandle({
            class: 'bar'
          })(
            h2({
              id: 'photos-title'
            })(
              'Herbs'
            ),
            Status()(() => `${$index() + 1} of ${PHOTOS.length}`),
            Button({
              disabled: () => $index() === 0,
              onClick() {
                $index($index() - 1)
              }
            })(
              'Previous'
            ),
            Button({
              disabled: () => $index() === LAST,
              onClick() {
                $index($index() + 1)
              }
            })(
              'Next'
            ),
            DialogCloseButton({
              as: Button
            })(
              'Close'
            )
          ),
          Carousel({
            class: 'photos',
            index: $index,
            onTurn(next) {
              onTurn(next)
              $index(next)
            },
            'aria-label': 'Photos'
          })(
            ...PHOTOS.map(photo => (
              ZoomArea({
                // On the dark around a photo, and not the second press of a double one
                onClick(event) {
                  if (event.target === event.currentTarget && event.detail < 2) {
                    requestClose(event.currentTarget)
                  }
                }
              })(
                img(photo)
              )
            ))
          )
        )
      )
    )
  }
}
