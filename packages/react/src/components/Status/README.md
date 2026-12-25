# Status

A message that a screen reader reads as it comes, without moving focus: what is being saved, or how many plants have been found.

## Usage

Render it before there is a message, so that the message is heard as it comes:

```tsx
import { Status } from '@b6x/react/components/Status'

interface SaveStatusProps {
  saving: boolean
}

export function SaveStatus({ saving }: SaveStatusProps) {
  return <Status>{saving && 'Saving…'}</Status>
}
```

Where the eye sees it anyway, the message is heard alone, as a [`VisuallyHidden`](../VisuallyHidden/README.md) with the `Status` in `as`:

```tsx
import { useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { Status } from '@b6x/react/components/Status'
import { VisuallyHidden } from '@b6x/react/components/VisuallyHidden'

export function PlantCounter() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Button onClick={() => setCount(count + 1)}>Add a plant</Button>
      <span aria-hidden>{count}</span>
      <VisuallyHidden as={Status}>
        {count > 0 && `Plants in the garden: ${count}`}
      </VisuallyHidden>
    </>
  )
}
```

## Props

It has no props of its own. It takes those of a `<span>`, `className` and `ref` too, but for `role`, which is `status`.

## Styles

It brings none: it is an empty `<span>` until there is a message in it.

## Notes

- It is in the page before its message: a message that comes together with it is heard too. Do not put the `Status` itself under a condition, only what is in it.
- The message shows and goes at once. What should not flash in a wait that is over in a moment, such as a spinner beside the words, comes in by an `animation` with a delay, in the application's stylesheet.
- `busy` alone is not heard everywhere: on macOS, iOS and Android a change in the state of the control in focus reaches no screen reader. So a page that waits says it in a `Status`.
- A screen reader reads it once it has finished with what it is reading. What cannot wait, such as a failure, is an element with `role='alert'`.
- A message over the page that leaves by itself is a [`Toaster`](../Toaster/README.md).
