import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fireEvent } from 'storybook/test'
import { drawPhoto } from '../../shared/photo.mock.ts'
import { pointAt } from '../../shared/touch.mock.ts'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton,
  DialogHandle
} from '../Dialog/index.ts'
import { ZoomArea } from './ZoomArea.tsx'

// The look is the application's: the size of the area, and the motion of the picture
const PHOTO = `
  .photo {
    block-size: 360px;
    inline-size: min(480px, calc(100vw - 32px));
    background: black;
  }

  .photo img {
    transition: 200ms ease-out;
    transition-property: scale, translate;
  }

  @media (prefers-reduced-motion: reduce) {
    .photo img {
      transition: none;
    }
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

  .viewer > .bar {
    padding: 8px 16px;
    text-align: end;
  }

  .viewer > .photo {
    flex: 1;
    min-block-size: 0;
    inline-size: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    .viewer {
      transition: none;
    }
  }
`
// The area is told of its size as it is first drawn, and at another one than before the photo is whole. It hears its keys
// once it is told that it is in sight. The browser tells all observers at one time, in any order
const waitSeen = (photo: Element) => new Promise((resolve) => {
  new IntersectionObserver(() => setTimeout(resolve)).observe(photo)
})
const meta = {
  title: 'Components/ZoomArea',
  component: ZoomArea,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    minZoom: {
      control: {
        type: 'range',
        min: 0.1,
        max: 1,
        step: 0.1
      }
    },
    maxZoom: {
      control: {
        type: 'range',
        min: 1,
        max: 20,
        step: 1
      }
    },
    doublePressZoom: {
      control: {
        type: 'range',
        min: 1,
        max: 10,
        step: 0.5
      }
    }
  },
  args: {
    className: 'photo',
    minZoom: 1,
    maxZoom: 4,
    doublePressZoom: 2.5,
    role: 'group',
    tabIndex: 0,
    'aria-label': 'Photo'
  },
  render: props => (
    <>
      <style>
        {PHOTO}
      </style>
      <ZoomArea {...props}>
        <img
          src={drawPhoto(1200, 900, 190)}
          alt='Basil on the windowsill'
        />
      </ZoomArea>
    </>
  )
} satisfies Meta<typeof ZoomArea>

export default meta

type Story = StoryObj<typeof meta>

/** Whole in its area. Two fingers, a double press, plus and minus, and a wheel with Ctrl zoom it */
export const Default: Story = {}

/** Zoomed in: a finger, a mouse and the arrows move it, and it is whole again at another double press */
export const Zoomed: Story = {
  play: async ({ canvas }) => {
    const photo = canvas.getByRole('img')

    await waitSeen(photo)
    await fireEvent.pointerUp(photo, pointAt(photo))
    await fireEvent.pointerUp(photo, pointAt(photo))
  }
}

/** Smaller than whole, where `minZoom` lets it be: it stands in the middle, and the area takes no finger */
export const ZoomedOut: Story = {
  args: {
    minZoom: 0.5
  },
  play: async ({ canvas }) => {
    const photo = canvas.getByRole('img')

    await waitSeen(photo)
    await fireEvent.keyDown(photo, {
      key: '-'
    })
  }
}

/** Smaller than its area, it stays as large as it is */
export const Small: Story = {
  render: props => (
    <>
      <style>
        {PHOTO}
      </style>
      <ZoomArea {...props}>
        <img
          src={drawPhoto(160, 120, 45)}
          alt='A seedling'
        />
      </ZoomArea>
    </>
  )
}

/** In the first format that the browser knows: of a `<picture>` it is the image in it that stands whole and is zoomed */
export const Formats: Story = {
  render: props => (
    <>
      <style>
        {PHOTO}
      </style>
      <ZoomArea {...props}>
        <picture>
          <source
            type='image/svg+xml'
            srcSet={drawPhoto(900, 1200, 320)}
          />
          <img
            src={drawPhoto(160, 120, 320)}
            alt='Thyme after a week'
          />
        </picture>
      </ZoomArea>
    </>
  )
}

/** One photo over the page: its keys are heard wherever focus is, and a finger pulls it away while it is whole */
export const InDialog: Story = {
  parameters: {
    layout: 'fullscreen'
  },
  render: function Render({ minZoom, maxZoom, doublePressZoom }) {
    const [open, setOpen] = useState(true)

    return (
      <>
        <style>
          {PHOTO + VIEWER}
        </style>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Photo
        </Button>
        <Dialog
          className='viewer'
          open={open}
          onClose={() => setOpen(false)}
          aria-label='Photo'
        >
          <DialogHandle className='bar'>
            <DialogCloseButton as={Button}>Close</DialogCloseButton>
          </DialogHandle>
          <ZoomArea
            className='photo'
            minZoom={minZoom}
            maxZoom={maxZoom}
            doublePressZoom={doublePressZoom}
          >
            <img
              src={drawPhoto(900, 1200, 45)}
              alt='Mint in the evening sun'
            />
          </ZoomArea>
        </Dialog>
      </>
    )
  }
}
