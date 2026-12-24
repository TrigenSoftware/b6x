# PullToRefresh

Where the page shows that a finger pulls it down from its very top, to refresh it. It takes the place of the browser's own pull, which loads the document anew, and what is typed in it goes. It tells how far the pull has come, and the application draws that.

## Usage

It goes where the pull shows, at the top of the page or over it. Not everyone can drag, so the page has a button that refreshes it too, and how it goes is said in a [`Status`](../Status/README.md):

```ts
import { type Accessor, when } from 'nanoviews/store'
import { component$, fragment, h1, li, span, ul, for_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { PullToRefresh } from '@b6x/nanoviews/components/PullToRefresh'
import { Status } from '@b6x/nanoviews/components/Status'
import { VisuallyHidden } from '@b6x/nanoviews/components/VisuallyHidden'
import styles from './Garden.module.css'

interface GardenProps {
  $plants: Accessor<string[]>
  $refreshing: Accessor<boolean>
  onRefresh(): void
}

export const Garden = component$(({ $plants, $refreshing, onRefresh }: GardenProps) => (
  fragment(
    PullToRefresh({
      class: styles.pull,
      refreshing: $refreshing,
      onRefresh
    })(
      span()(when($refreshing, '…', '↓'))
    ),
    h1()('Garden'),
    Button({
      busy: $refreshing,
      onClick: onRefresh
    })(
      'Refresh'
    ),
    VisuallyHidden({
      as: Status
    })(
      when($refreshing, 'Refreshing…')
    ),
    ul()(
      for_($plants, plant => plant)((_$plant, _$index, plant) => (
        li()(plant)
      ))
    )
  )
))
```

Here the page gives way to an arrow, which turns over once letting go refreshes:

```css
.pull {
  display: grid;
  place-content: center;
  transition: --pullToRefreshProgress 200ms;
  block-size: calc(56px * var(--pullToRefreshProgress));
  overflow: clip;
}

.pull[data-pulling=far] > span {
  rotate: 180deg;
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `refreshing` | `Signalish<boolean>` | `false` | What the pull has asked for is on its way. Until that has come the pull stays where letting go refreshes, and the page is not pulled again. |
| `onRefresh` | `() => void` | required | The finger was let go of far enough down: refresh. |

All other props go to the `<div>`, `class` and `ref` too. Assistive technologies pass over it: it has `aria-hidden`.

## Drawing the pull

It brings no look of its own, only a number and two attributes:

| Property | What it tells |
|----------|---------------|
| `--pullToRefreshProgress` | 0 at rest and 1 where letting go refreshes, 140 pixels down. Further down it goes on, ever slower, and never comes to 3. |

| Selector | What it finds |
|----------|---------------|
| `[data-pulling]` | It is under the finger. |
| `[data-pulling=far]` | It is under the finger, so far down that letting go refreshes. |
| `[data-refreshing]` | It waits for the answer, with `refreshing`. The progress stays at 1. |

- A `transition` of the property itself takes all that is drawn by it back at once. Under the finger there is none.
- Without `refreshing` it goes back as the finger lets go, and the next pull refreshes again.
- A gap moves the page, and the browser paints all of it again at each step. A sign that floats over a heavy page and moves by its `translate` costs less:

```css
.pull {
  position: fixed;
  inset-block-start: -48px;
  inset-inline: 0;
  z-index: 1;
  transition: --pullToRefreshProgress 200ms;
  margin-inline: auto;
  inline-size: 40px;
  translate: 0 calc(72px * var(--pullToRefreshProgress));
}
```

## When the page is not pulled

- What takes the finger itself keeps it: a list that still scrolls up, a slider, a map, a picture zoomed in, or a field in focus.
- A dialog or a popover over the page keeps it too, and one with a [`DialogHandle`](../Dialog/README.md#a-sheet) is pulled itself.
- While it is hidden, as on a wide screen, the page is not pulled.

## The browser's own pull

While it is in the page, the browser's own pull is off, and on an iPhone the page does not bounce at its ends. It is off while the component is hidden too, and the application gives it back then:

```css
@media (width >= 1000px) {
  .pull {
    display: none;
  }

  html {
    overscroll-behavior: auto;
  }
}
```
