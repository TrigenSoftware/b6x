# Swap

Contents and a `SwapPlaceholder`, which stands in for them while they load, in one place. That place is as large as the larger of the two, so nothing under them jumps as the contents come.

## Usage

The contents come over what stands in for them, and the button under both stays where it is:

```ts
import type { Accessor } from 'nanoviews/store'
import { component$, fragment, li, ul, for_, if_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Swap, SwapPlaceholder } from '@b6x/nanoviews/components/Swap'
import styles from './PlantList.module.css'

interface PlantListProps {
  // None until they have loaded
  $plants: Accessor<string[] | undefined>
  onAdd(): void
}

export const PlantList = component$(({ $plants, onAdd }: PlantListProps) => (
  fragment(
    Swap({
      class: styles.plants
    })(
      SwapPlaceholder({
        class: styles.shape
      }),
      if_($plants)(() => (
        ul()(
          for_($plants, plant => plant)((_$plant, _$index, plant) => (
            li()(plant)
          ))
        )
      ))
    ),
    Button({
      onClick: onAdd
    })(
      'Add a plant'
    )
  )
))
```

```css
/* The usual size of what comes, with a grey bar for each line */
.shape {
  background: repeating-linear-gradient(#ddd 0 16px, transparent 16px 24px);
  block-size: 120px;
}
```

## Props

### Swap

It has no props of its own. It takes those of a `<div>`, `class` and `ref` too. Its children are always two, and the types refuse any other:

1. A `SwapPlaceholder`.
2. The contents, one element, or `undefined`, `null` or `false` until they are there.

### SwapPlaceholder

It has no props of its own. It takes those of a `<div>`, `class` and `ref` too.

## Styles

It brings one cell for both, and hides the placeholder once there is something after it. It is `visibility: hidden` then: it keeps its room, and nobody sees or reaches it.

The stylesheet alone tells which of the two is seen, so the application fades one into the other in its own:

```css
.plants > * {
  transition: opacity 0.2s, visibility 0.2s;

  @starting-style {
    opacity: 0;
  }
}

/* The placeholder, once the contents are after it */
.plants > .shape:has(+ *) {
  opacity: 0;
}
```

## Notes

- Give the placeholder the usual size of what comes, and not the largest: it keeps its room under short contents too.
- Only the contents stand under a condition. A placeholder that takes turns with them would be gone together with its room.
- Contents that are smaller than the placeholder, such as the words that nothing could come, fill the room. With `align-items: center` on the `Swap` they stand in the middle of its height.
- An endless motion in the placeholder goes on unseen. One of `opacity` or `transform` costs nothing there, and any other is to be stopped with the selector above.
- A grey shape says nothing to a screen reader. That the contents are on their way is said in a [`Status`](../Status/README.md).
