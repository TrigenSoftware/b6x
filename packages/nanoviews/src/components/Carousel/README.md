# Carousel

Pages in a row, one in view, that a finger, a wheel, the arrows or the Tab key turn. It is a scroll of the browser, with its `index` in the hands of its owner, and one swipe is one page.

## Usage

`index` is the page it stands at, and a signal in it takes the one that a person turns to. Not everyone can drag, so there are buttons that turn it too, and a [`Status`](../Status/README.md) says where it stands:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, img } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Carousel } from '@b6x/nanoviews/components/Carousel'
import { Status } from '@b6x/nanoviews/components/Status'
import styles from './PlantPhotos.module.css'

interface Photo {
  src: string
  alt: string
}

interface PlantPhotosProps {
  photos: Photo[]
}

export const PlantPhotos = component$(({ photos }: PlantPhotosProps) => {
  const $index = signal(0)

  return (
    fragment(
      Carousel({
        class: styles.photos,
        index: $index,
        'aria-label': 'Photos'
      })(
        ...photos.map(({ src, alt }) => (
          img({
            src,
            alt
          })
        ))
      ),
      Status()(() => `${$index() + 1} of ${photos.length}`),
      Button({
        disabled: () => $index() === 0,
        onClick() {
          $index($index() - 1)
        }
      })(
        'Previous'
      ),
      Button({
        disabled: () => $index() === photos.length - 1,
        onClick() {
          $index($index() + 1)
        }
      })(
        'Next'
      )
    )
  )
})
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

Each child is a page.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `index` | `Signalish<number>` | required | The page it stands at, from 0. As it changes, the carousel goes there. A signal takes the page that a person turns to by itself. |
| `onIndexChange` | `(index: number) => void` | | A person turns it to another page. An `index` that is only read, such as one in the address, needs it: take the page in that, or the carousel goes back. |

All other props go to the `<div>`, `class` and `ref` too. It is a `group`, so give it a name, by `aria-label` or `aria-labelledby`.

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

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, img } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { LoopCarousel } from '@b6x/nanoviews/components/Carousel'
import { Status } from '@b6x/nanoviews/components/Status'
import styles from './PlantPhotos.module.css'

interface Photo {
  src: string
  alt: string
}

interface PhotoLoopProps {
  photos: Photo[]
}

export const PhotoLoop = component$(({ photos }: PhotoLoopProps) => {
  const count = photos.length
  const $index = signal(0)

  return (
    fragment(
      LoopCarousel({
        class: styles.photos,
        index: $index,
        'aria-label': 'Photos'
      })(
        ...photos.map(({ src, alt }) => (
          img({
            src,
            alt
          })
        ))
      ),
      Status()(() => `${$index() + 1} of ${count}`),
      Button({
        onClick() {
          $index(($index() - 1 + count) % count)
        }
      })(
        'Previous'
      ),
      Button({
        onClick() {
          $index(($index() + 1) % count)
        }
      })(
        'Next'
      )
    )
  )
})
```

- `index` counts the pages as they come: on from the last one it is 0.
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

```ts
import { type Accessor, signal } from 'nanoviews/store'
import { component$, h2, img } from 'nanoviews'
import { requestClose } from '@b6x/nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Carousel } from '@b6x/nanoviews/components/Carousel'
import { Dialog, DialogCloseButton, DialogHandle } from '@b6x/nanoviews/components/Dialog'
import { Status } from '@b6x/nanoviews/components/Status'
import { ZoomArea } from '@b6x/nanoviews/components/ZoomArea'
import styles from './PhotoViewer.module.css'

interface Photo {
  src: string
  alt: string
}

interface PhotoViewerProps {
  photos: Photo[]
  $open: Accessor<boolean>
  onClose(): void
}

export const PhotoViewer = component$(({ photos, $open, onClose }: PhotoViewerProps) => {
  const $index = signal(0)

  return (
    Dialog({
      class: styles.viewer,
      open: $open,
      onClose,
      'aria-labelledby': 'photos-title'
    })(
      DialogHandle({
        class: styles.bar
      })(
        h2({
          id: 'photos-title'
        })(
          'Basil'
        ),
        Status()(() => `${$index() + 1} of ${photos.length}`),
        Button({
          disabled: () => $index() === 0,
          onClick() {
            $index($index() - 1)
          }
        })(
          'Previous'
        ),
        Button({
          disabled: () => $index() === photos.length - 1,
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
        class: styles.photos,
        index: $index,
        'aria-label': 'Photos'
      })(
        ...photos.map(({ src, alt }, page) => (
          ZoomArea({
            // A mouse on the dark around a photo, and not the second press of a double one. The first tap of a double
            // one, which zooms the photo from there too, would close the viewer
            onClick(event) {
              if (
                event.target === event.currentTarget
                && event.detail < 2
                && !matchMedia('(pointer: coarse)').matches
              ) {
                requestClose(event.currentTarget)
              }
            }
          })(
            img({
              // Before `src`, or Safari takes no notice of it
              loading: () => (Math.abs(page - $index()) > 1 ? 'lazy' : 'eager'),
              decoding: 'sync',
              src,
              alt
            })
          )
        ))
      )
    )
  )
})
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

The photos beside the one in view load ahead, and the others wait. With `lazy` on all of them Firefox and Safari 18 start to load a photo only once it is in view, and its page comes empty. `decoding: 'sync'` draws a photo together with its page. Without it Safari may show the page first and the photo in it a moment later, above all in a `LoopCarousel`.

A press on the dark around a photo lands on the `ZoomArea` itself, and the application decides what it does. Here one of a mouse asks the viewer to close, as Escape does. A tap does not, as it may be the first of a double one, which zooms the photo from there too. The event itself does not tell them apart: on an iPhone the `pointerType` of a tap is `mouse`.

The [`PhotoViewer` story](Carousel.stories.ts) shows it at work.
