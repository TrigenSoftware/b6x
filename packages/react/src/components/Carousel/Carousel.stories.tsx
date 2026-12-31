import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  type MouseEvent,
  useState
} from 'react'
import { fn } from 'storybook/test'
import { PHOTOS } from '@b6x/test/photo'
import { requestClose } from '../../index.ts'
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
} from './Carousel.tsx'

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

// A mouse on the dark around a photo, and not the second press of a double one. The first tap of a double one, which
// zooms the photo from there too, would close the viewer
function onPhotoClick(event: MouseEvent) {
  if (
    event.target === event.currentTarget
    && event.detail < 2
    && !matchMedia('(pointer: coarse)').matches
  ) {
    requestClose(event.currentTarget)
  }
}

const meta = {
  title: 'Components/Carousel',
  component: Carousel,
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['index']
    }
  },
  args: {
    className: 'row',
    'aria-label': 'Photos of herbs',
    index: 0,
    onIndexChange: fn()
  },
  render: function Render({
    index: initialIndex,
    onIndexChange,
    ...props
  }) {
    const [index, setIndex] = useState(initialIndex)

    return (
      <>
        <style>
          {PHOTOS_ROW + PEEKING}
        </style>
        <Carousel
          {...props}
          index={index}
          onIndexChange={(next) => {
            onIndexChange(next)
            setIndex(next)
          }}
        >
          {PHOTOS.map(({ src, alt }) => (
            <img
              key={src}
              src={src}
              alt={alt}
            />
          ))}
        </Carousel>
        <Status>
          {`${index + 1} of ${PHOTOS.length}`}
        </Status>
        {' '}
        <Button
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Previous
        </Button>
        {' '}
        <Button
          disabled={index === LAST}
          onClick={() => setIndex(index + 1)}
        >
          Next
        </Button>
      </>
    )
  }
} satisfies Meta<typeof Carousel>

export default meta

type Story = StoryObj<typeof meta>

/** A finger, a wheel, the arrows and the buttons turn it: one swipe is one page */
export const Default: Story = {}

/** The neighbours of a page are seen at the edges, in the padding of the carousel */
export const Peeking: Story = {
  args: {
    className: 'row peeking',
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
    className: 'row peeking'
  },
  render: function Render({
    index: initialIndex,
    onIndexChange,
    ...props
  }) {
    const [index, setIndex] = useState(initialIndex)

    return (
      <>
        <style>
          {PHOTOS_ROW + PEEKING}
        </style>
        <LoopCarousel
          {...props}
          index={index}
          onIndexChange={(next) => {
            onIndexChange(next)
            setIndex(next)
          }}
        >
          {PHOTOS.map(({ src, alt }) => (
            <img
              key={src}
              src={src}
              alt={alt}
            />
          ))}
        </LoopCarousel>
        <Status>
          {`${index + 1} of ${PHOTOS.length}`}
        </Status>
        {' '}
        <Button onClick={() => setIndex((index + LAST) % PHOTOS.length)}>
          Previous
        </Button>
        {' '}
        <Button onClick={() => setIndex((index + 1) % PHOTOS.length)}>
          Next
        </Button>
      </>
    )
  }
}

/** Photos over the page. A finger turns them, zooms in, and pulls the viewer away. So do the keys, and Escape */
export const PhotoViewer: Story = {
  parameters: {
    layout: 'fullscreen'
  },
  render: function Render({ onIndexChange }) {
    const [open, setOpen] = useState(true)
    const [index, setIndex] = useState(0)

    return (
      <>
        <style>
          {VIEWER}
        </style>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Photos
        </Button>
        <Dialog
          className='viewer'
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby='photos-title'
        >
          <DialogHandle className='bar'>
            <h2 id='photos-title'>Herbs</h2>
            <Status>
              {`${index + 1} of ${PHOTOS.length}`}
            </Status>
            <Button
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Previous
            </Button>
            <Button
              disabled={index === LAST}
              onClick={() => setIndex(index + 1)}
            >
              Next
            </Button>
            <DialogCloseButton as={Button}>Close</DialogCloseButton>
          </DialogHandle>
          <Carousel
            className='photos'
            index={index}
            onIndexChange={(next) => {
              onIndexChange(next)
              setIndex(next)
            }}
            aria-label='Photos'
          >
            {PHOTOS.map(({ src, alt }) => (
              <ZoomArea
                key={src}
                onClick={onPhotoClick}
              >
                <img
                  src={src}
                  alt={alt}
                />
              </ZoomArea>
            ))}
          </Carousel>
        </Dialog>
      </>
    )
  }
}
