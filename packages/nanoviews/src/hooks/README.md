# Hooks

Most of what a hook does in React needs none here: a signal holds the state of a control, and a behavior of an element is a [custom event](../custom-events/README.md). The hooks that there are have one entry, `@b6x/nanoviews/hooks`.

| Hook | What it does |
|------|--------------|
| [`useSecondPressGuard`](#usesecondpressguard) | Keeps the second press of a double one from what the first has brought under the pointer. |

## useSecondPressGuard

A press may take what it was aimed at from under the pointer: a dialog closes, a page opens, a row goes. The second press of a double one then falls on what has come there. `useSecondPressGuard` refuses it in the whole application, so its root component calls it, once:

```ts
import { component$, h1, main } from 'nanoviews'
import { useSecondPressGuard } from '@b6x/nanoviews/hooks'

export const App = component$(() => {
  useSecondPressGuard()

  return (
    main()(
      h1()('Garden')
    )
  )
})
```

- It takes nothing and returns nothing.
- Where what was pressed still stands, every press counts, however quick: a box ticked and unticked, a word selected, two buttons side by side.
- A button that its own press makes anew is another one, so it takes no second press for half a second.
- A press of the keyboard is never refused, nor is one that a script makes, as Testing Library does in a test.
