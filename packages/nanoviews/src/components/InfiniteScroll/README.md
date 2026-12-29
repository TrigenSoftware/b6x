# InfiniteScroll

The end of a list that comes a page at a time. It asks for the next page as it comes near, before a person gets there, and once for each.

## Usage

It stands right after the list while there are pages left. What is in it is for a person who gets there before the next page does. After a failure that is a button, and the end is `paused`:

```ts
import type { Accessor } from 'nanoviews/store'
import { component$, fragment, li, p, ul, for_, if_ } from 'nanoviews'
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
    if_($hasNext)(() => (
      InfiniteScroll({
        loading: $loading,
        paused: $failed,
        onLoadMore
      })(
        Status()(
          if_($loading)(() => 'Loading more…')
        ),
        if_($failed)(() => (
          p({
            role: 'alert'
          })(
            'Could not load more plants',
            Button({
              onClick: onLoadMore
            })(
              'Try again'
            )
          )
        ))
      )
    ))
  )
))
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `loading` | `Signalish<boolean>` | required | The next page is on its way. It asks for none until that has come. |
| `paused` | `Signalish<boolean>` | `false` | It asks for none by itself, as after a failure: only what is in it does, such as a button. |
| `ahead` | `Signalish<number>` | `0.5` | How near the end comes before it asks, in heights of the window. |
| `onLoadMore` | `() => void` | required | The end is near, and no page is on its way: load the next one. |

All other props go to the `<div>`, `class` and `ref` too.

## When it asks

- It asks as it is half the height of the window under the foot of it. At the pace of reading the page is there before the end is seen. Where the answers are slow, let it ask earlier: with `ahead: 1` it is a whole window before.
- In a box that scrolls, such as a [dialog](../Dialog/README.md), the foot and the height are those of the box, wherever on the page it stands.
- It asks once, and again only after `loading` has come and gone. If the end is still near then, as after a short page, it asks for the next one at once.
- After a failure the end is still near too, and without `paused` it would ask again and again.

## Focus

Try again goes with its press. The browser would leave focus to nobody then, and the next Tab would pass over all the rows that come. So focus goes to the last row: to the last control in it, or to the row itself where it has none. A field is passed over, as it would raise the on-screen keyboard. From there Tab leads to the first of the new rows. It is the same where the end itself goes, as the last page has come, with focus in it.

Let a Load more, which a person presses for each page, go with its press too, until the page has come. One that stays keeps focus, and then all the new rows are above it.

The last row is that of the list right before the end, so let nothing stand between the two. The end may be alone in a box of its own.

## Styles

It brings none.

## Notes

- With no pages left it goes too, and a word that this was the last one may stand in its place.
- The `Status` is there before there is something to say in it, so that a screen reader reads that more is on its way.
