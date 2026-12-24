# InfiniteScroll

The end of a list that comes a page at a time. It asks for the next page as it comes near, before a person gets there, and once for each.

## Usage

It stands after the list while there are pages left. What is in it is for a person who gets there before the next page does. After a failure a button takes its place:

```ts
import type { Accessor } from 'nanoviews/store'
import { component$, fragment, li, p, ul, for_, if_, match_, when_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { InfiniteScroll } from '@b6x/nanoviews/components/InfiniteScroll'
import { Status } from '@b6x/nanoviews/components/Status'

interface PlantListProps {
  $plants: Accessor<string[]>
  $hasNext: Accessor<boolean>
  $loading: Accessor<boolean>
  $failed: Accessor<boolean>
  onLoadMore(): void
}

export const PlantList = component$(({ $plants, $hasNext, $loading, $failed, onLoadMore }: PlantListProps) => (
  fragment(
    ul()(
      for_($plants, plant => plant)((_$plant, _$index, plant) => (
        li()(plant)
      ))
    ),
    match_(
      when_($failed, () => (
        p({
          role: 'alert'
        })(
          'Could not load more plants',
          Button({
            onClick: onLoadMore
          })('Try again')
        )
      )),
      when_($hasNext, () => (
        InfiniteScroll({
          loading: $loading,
          onLoadMore
        })(
          Status()(
            if_($loading)(() => 'Loading more…')
          )
        )
      ))
    )
  )
))
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `loading` | `Signalish<boolean>` | required | The next page is on its way. It asks for none until that has come. |
| `ahead` | `Signalish<number>` | `0.5` | How near the end comes before it asks, in heights of the window. |
| `onLoadMore` | `() => void` | required | The end is near, and no page is on its way: load the next one. |

All other props go to the `<div>`, `class` and `ref` too.

## When it asks

- It asks as it is half the height of the window under the foot of it. At the pace of reading the page is there before the end is seen. Where the answers are slow, let it ask earlier: with `ahead: 1` it is a whole window before.
- In a box that scrolls, such as a [dialog](../Dialog/README.md), the foot and the height are those of the box. Safari 18 asks there as the end is seen.
- It asks once, and again only after `loading` has come and gone. If the end is still near then, as after a short page, it asks for the next one at once.

## Styles

It brings none.

## Notes

- After a failure take it out of the page, as here. Left there, it would ask again and again, as the end is still near.
- With no pages left it goes too, and a word that this was the last one may stand in its place.
- The `Status` is there before there is something to say in it, so that a screen reader reads that more is on its way.
