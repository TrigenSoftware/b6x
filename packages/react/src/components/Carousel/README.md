# Carousel

Pages in a row, one in view, that a finger, a wheel, the arrows or the Tab key turn. It is a scroll of the browser, with its `index` in the hands of its owner, and one swipe is one page.

## Usage

`index` says which page it stands at, and `onIndexChange` that a person has turned it to another one. Not everyone can drag, so there are buttons that turn it too, and a [`Status`](../Status/README.md) says where it stands:

```tsx
import { useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { Carousel } from '@b6x/react/components/Carousel'
import { Status } from '@b6x/react/components/Status'
import styles from './PlantPhotos.module.css'

interface Photo {
  src: string
  alt: string
}

interface PlantPhotosProps {
  photos: Photo[]
}

export function PlantPhotos({ photos }: PlantPhotosProps) {
  const [index, setIndex] = useState(0)

  return (
    <>
      <Carousel
        className={styles.photos}
        index={index}
        onIndexChange={setIndex}
        aria-label='Photos'
      >
        {photos.map(({ src, alt }) => (
          <img
            key={src}
            src={src}
            alt={alt}
          />
        ))}
      </Carousel>
      <Status>{`${index + 1} of ${photos.length}`}</Status>
      <Button
        disabled={index === 0}
        onClick={() => setIndex(index - 1)}
      >
        Previous
      </Button>
      <Button
        disabled={index === photos.length - 1}
        onClick={() => setIndex(index + 1)}
      >
        Next
      </Button>
    </>
  )
}
```

```css
.photos {
  gap: 8px;
  padding-inline: 32px;
  scroll-behavior: smooth;
  scrollbar-width: none;
}

.photos > img {
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
```

Each child is a page. The [hook](../../hooks/README.md#usepropstate) `usePropState('index', 0)` gives the state together with `index` and `onIndexChange`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `index` | `number` | required | The page it stands at, from 0. As it changes, the carousel goes there. |
| `onIndexChange` | `(index: number) => void` | required | A person turns it to another page. Take that in `index`, or it goes back. |

All other props go to the `<div>`, `className` and `ref` too. It is a `group`, so give it a name, by `aria-label` or `aria-labelledby`.

## Keyboard

| Key | What it does |
|-----|--------------|
| ← → | The page before and the next one. In a right-to-left page it is the other way round. |
| Tab | Goes to the carousel, and on through what is in its pages, which turns it. |

The arrows turn it while focus is in it, and in a dialog wherever focus is. In a field, a select or a player the arrows are its own, and one held with Shift, Ctrl, Alt or Meta is left to the browser.

## Turning

- One swipe is one page, however long and swift.
- A scroll of a person cannot be refused, so a turn that its owner does not take is taken back: a carousel whose `index` has not followed within a second returns to it.
- On its way to an `index` that is far off, it tells of none of the pages that it passes.
- As its width changes, as when a phone is turned, it stays at its page.

## In a loop

In a `LoopCarousel` the first page comes after the last one, whatever turns it. It takes the same props, and its buttons go round too, so there is no end at which they are disabled:

```tsx
import { useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { LoopCarousel } from '@b6x/react/components/Carousel'
import { Status } from '@b6x/react/components/Status'
import styles from './PlantPhotos.module.css'

interface Photo {
  src: string
  alt: string
}

interface PhotoLoopProps {
  photos: Photo[]
}

export function PhotoLoop({ photos }: PhotoLoopProps) {
  const [index, setIndex] = useState(0)
  const count = photos.length

  return (
    <>
      <LoopCarousel
        className={styles.photos}
        index={index}
        onIndexChange={setIndex}
        aria-label='Photos'
      >
        {photos.map(({ src, alt }) => (
          <img
            key={src}
            src={src}
            alt={alt}
          />
        ))}
      </LoopCarousel>
      <Status>{`${index + 1} of ${count}`}</Status>
      <Button onClick={() => setIndex((index - 1 + count) % count)}>
        Previous
      </Button>
      <Button onClick={() => setIndex((index + 1) % count)}>
        Next
      </Button>
    </>
  )
}
```

- `index` and `onIndexChange` count the pages as they come: on from the last one `onIndexChange` says 0.
- No page is copied. Each goes from one side to the other while nobody sees it, so it keeps its state and its `id`, and Tab and a screen reader go through the pages in their order.
- It goes to a new `index` by the short way round.
- Of two pages a swipe, a wheel or an arrow brings the other one from the side that it points to, and a new `index` from the next side. One page turns nowhere.
- The row is a grid, and it gives each page its column: `display` and the columns are its own, while `gap` and `padding-inline` are the application's here too. It shows no scrollbar, which would tell nothing.

It is a component of its own, so that a page with a plain `Carousel` does not load the code of the loop.

## Styles

It brings the row, the scroll that stops at each page, and the width of a page. That is the width of the carousel less its padding, so with a padding its neighbours are seen at the edges, as here.

`scroll-behavior` is how it goes to another `index`. Under a finger it goes as the finger does. For a person who asks for less motion it goes there at once:

```css
@media (prefers-reduced-motion: reduce) {
  .photos {
    scroll-behavior: auto;
  }
}
```

## A photo viewer

It is no component of its own: a [`Dialog`](../Dialog/README.md) with a `Carousel` in it, and a [`ZoomArea`](../ZoomArea/README.md) on each page. With its bar in a `DialogHandle` a finger pulls it away, by a photo too:

```tsx
import { type MouseEvent, useState } from 'react'
import { requestClose } from '@b6x/react'
import { Button } from '@b6x/react/components/Button'
import { Carousel } from '@b6x/react/components/Carousel'
import { Dialog, DialogCloseButton, DialogHandle } from '@b6x/react/components/Dialog'
import { Status } from '@b6x/react/components/Status'
import { ZoomArea } from '@b6x/react/components/ZoomArea'
import styles from './PhotoViewer.module.css'

interface Photo {
  src: string
  alt: string
}

interface PhotoViewerProps {
  photos: Photo[]
  open: boolean
  onClose(): void
}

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

export function PhotoViewer({ photos, open, onClose }: PhotoViewerProps) {
  const [index, setIndex] = useState(0)

  return (
    <Dialog
      className={styles.viewer}
      open={open}
      onClose={onClose}
      aria-labelledby='photos-title'
    >
      <DialogHandle className={styles.bar}>
        <h2 id='photos-title'>Basil</h2>
        <Status>{`${index + 1} of ${photos.length}`}</Status>
        <Button
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Previous
        </Button>
        <Button
          disabled={index === photos.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Next
        </Button>
        <DialogCloseButton as={Button}>Close</DialogCloseButton>
      </DialogHandle>
      <Carousel
        className={styles.photos}
        index={index}
        onIndexChange={setIndex}
        aria-label='Photos'
      >
        {photos.map(({ src, alt }, page) => (
          <ZoomArea
            key={src}
            onClick={onPhotoClick}
          >
            <img
              src={src}
              alt={alt}
              loading={Math.abs(page - index) > 1 ? 'lazy' : 'eager'}
              decoding='sync'
            />
          </ZoomArea>
        ))}
      </Carousel>
    </Dialog>
  )
}
```

```css
.viewer {
  display: flex;
  flex-direction: column;
  transition: opacity 200ms, translate 200ms;
  margin: 0;
  border: 0;
  background: black;
  padding: 0;
  block-size: 100%;
  max-block-size: none;
  inline-size: 100%;
  max-inline-size: none;
  color: white;
}

.viewer[data-hiding] {
  opacity: 0;
}

/* After a pull it goes down by itself */
.viewer[data-hiding=pulled] {
  opacity: 1;
}

.bar {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 16px;
}

.bar > h2 {
  flex: 1;
  margin: 0;
}

.photos {
  flex: 1;
  gap: 16px;
  min-block-size: 0;
  scroll-behavior: smooth;
  scrollbar-width: none;
}

.photos img {
  transition: scale 200ms, translate 200ms;
}
```

The photos beside the one in view load ahead, and the others wait. With `lazy` on all of them Firefox and Safari 18 start to load a photo only once it is in view, and its page comes empty. `decoding='sync'` draws a photo together with its page. Without it Safari may show the page first and the photo in it a moment later, above all in a `LoopCarousel`.

A press on the dark around a photo lands on the `ZoomArea` itself, and the application decides what it does. Here one of a mouse asks the viewer to close, as Escape does. A tap does not, as it may be the first of a double one, which zooms the photo from there too. The event itself does not tell them apart: on an iPhone the `pointerType` of a tap is `mouse`.

The [`PhotoViewer` story](Carousel.stories.tsx) shows it at work.
