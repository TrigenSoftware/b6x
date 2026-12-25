# Status

A message that a screen reader reads as it comes, without moving focus: what is being saved, or how many plants have been found.

## Usage

Render it before there is a message, so that the message is heard as it comes:

```ts
import type { Accessor } from 'nanoviews/store'
import { component$, if_ } from 'nanoviews'
import { Status } from '@b6x/nanoviews/components/Status'

interface SaveStatusProps {
  $saving: Accessor<boolean>
}

export const SaveStatus = component$(({ $saving }: SaveStatusProps) => (
  Status()(
    if_($saving)(() => 'Saving…')
  )
))
```

Where the eye sees it anyway, the message is heard alone, as a [`VisuallyHidden`](../VisuallyHidden/README.md) with the `Status` in `as`:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, span } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Status } from '@b6x/nanoviews/components/Status'
import { VisuallyHidden } from '@b6x/nanoviews/components/VisuallyHidden'

export const PlantCounter = component$(() => {
  const $count = signal(0)

  return (
    fragment(
      Button({
        onClick() {
          $count($count() + 1)
        }
      })(
        'Add a plant'
      ),
      span({
        'aria-hidden': 'true'
      })(
        $count
      ),
      VisuallyHidden({
        as: Status
      })(
        () => ($count() > 0 ? `Plants in the garden: ${$count()}` : '')
      )
    )
  )
})
```

## Props

It has no props of its own. It takes those of a `<span>`, `class` and `ref` too, but for `role`, which is `status`.

## Styles

It brings none: it is an empty `<span>` until there is a message in it.

## Notes

- It is in the page before its message: a message that comes together with it is heard too. Do not put the `Status` itself under a condition, only what is in it.
- The message shows and goes at once. What should not flash in a wait that is over in a moment, such as a spinner beside the words, comes in by an `animation` with a delay, in the application's stylesheet.
- `busy` alone is not heard everywhere: on macOS, iOS and Android a change in the state of the control in focus reaches no screen reader. So a page that waits says it in a `Status`.
- A screen reader reads it once it has finished with what it is reading. What cannot wait, such as a failure, is an element with `role='alert'`.
- A message over the page that leaves by itself is a [`Toaster`](../Toaster/README.md).
