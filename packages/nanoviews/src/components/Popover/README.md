# Popover

What opens over the page at a control and leaves the page in reach, such as a filter or a few settings: the native popover with its `open` in the hands of its owner. It stands at its `anchor`, tells when it is asked to close, gives focus back, and waits for its way out.

The actions of a button are a [`Menu`](../Menu/README.md), and what must be answered before anything else is a [`Dialog`](../Dialog/README.md).

## Usage

`anchor` is what it stands by, usually the button that opens it. Its owner alone opens and closes it: `onCancel` only asks.

The signal in `anchor` is the `ref` of the button:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, label } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Checkbox } from '@b6x/nanoviews/components/Checkbox'
import { Popover } from '@b6x/nanoviews/components/Popover'
import styles from './PlantFilter.module.css'

export const PlantFilter = component$(() => {
  const $button = signal<HTMLButtonElement | null>(null)
  const $open = signal(false)
  const $herbs = signal(false)

  return (
    fragment(
      Button({
        ref: $button,
        onClick() {
          $open(!$open())
        },
        'aria-expanded': $open
      })(
        'Filter'
      ),
      Popover({
        class: styles.popover,
        open: $open,
        anchor: $button,
        onCancel() {
          $open(false)
        },
        role: 'group',
        'aria-label': 'Filter'
      })(
        label()(
          Checkbox({
            checked: $herbs
          }),
          'Herbs alone'
        )
      )
    )
  )
})
```

Put it right after its button in the page, so that Tab goes from the button into it. Its role and its name are the application's, as what is in it decides them.

Its children are in the page only while it is open. What they show is needed until `onClose`: cleared together with `open`, it would go from a popover still on its way out.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `Signalish<boolean>` | required | Whether it is open. Only its owner closes it. |
| `anchor` | `Signalish<HTMLElement \| null>` | required | What it stands by, such as the button that opens it. |
| `onOpen` | `(popover: HTMLDivElement) => void` | | It has opened, with its contents in it, or has turned back on its way out, see [Focus](#focus). |
| `onCancel` | `(event: Event) => void` | | It is asked to close, see [Closing](#closing). Its owner closes it, or it stays. |
| `onClose` | `(event: ToggleEvent) => void` | | It has closed, its way out included: what it showed may go. |

All other props go to the `<div>`, `class` and `ref` too, but for `popover` and `inert`, which it sets itself.

## Closing

`onCancel` is called at Escape, the back gesture of a phone, a press outside, focus that goes outside and a breakpoint that hides its anchor. The anchor is not outside: a press on it is for its own handler.

- With no `onCancel` nothing asks to close it, and Escape is left to a dialog around it.
- The page stays in reach, so a press outside also presses what is there, such as a link. Under a finger `event.preventDefault()` in `onCancel` stops that: the tap closes the popover and does nothing else.

## Placement

It stands under its anchor, from the start of it. Where the window has no room, it goes over the anchor, or from the end of it, or to the middle when it is too wide for either. The gap and the width are the application's:

```css
.popover {
  inset-block: 8px;
  inline-size: max-content;
  max-inline-size: 320px;
}
```

- The gap is on both sides, as the popover may go over its anchor. It is an `inset` and not a `margin`: a browser without anchor positioning, such as Safari 18, leaves the popover in the middle of the window, and a margin would take it to the edge.
- With `max-content` it goes where its words have room. Without it the browser makes it narrower first, and wraps them.

`position-area` puts it anywhere else, in a class or in `style`, and it turns over from there. It may change in a `@media`:

| `position-area` | Where it stands |
|-----------------|-----------------|
| `block-end span-inline-end` | Under its anchor, starting where it starts. This is the default. |
| `block-end span-inline-start` | Under its anchor, ending where it ends. |
| `block-start` | Over its anchor, in the middle of it. |
| `inline-end span-block-end` | Beside its anchor, starting at the top of it. |

Safari before 26.6 counts the room down to the end of the page and not of the window, so on a page that scrolls the popover does not turn over, and may open out of sight. Where its anchor always stands at the bottom of the window, as in a bar there, give it `block-start span-inline-end`.

## Focus

- Focus stays where it is as it opens, unless its owner starts it in the popover, see below.
- A press on its words or its padding gives focus to the popover itself. It is no stop of Tab, so one that scrolls and has no control in it takes `tabIndex: 0`, for the keys to scroll it.
- As it closes, focus that is in it goes back to what had it, or else to the anchor. Under a finger a field does not get it, as the on-screen keyboard would come with it. Where the person goes on typing, as after an emoji, the application gives focus to the field itself.

A popover that is a dialog of its own, with `role: 'dialog'`, starts focus in itself. `onOpen` tells its owner when the contents are there, and `startFocus` goes by the rules of a [`Dialog`](../Dialog/README.md#focus): focus starts on the first control, in a group of radios on the checked one, and waits for a part that is `aria-busy`. Under a finger it starts on the popover itself, so that a field does not raise the on-screen keyboard, or on a checked radio, which raises none: a long list opens at what is chosen.

```ts
import { type WritableSignal, signal, toggleOf } from 'nanoviews/store'
import { component$, fragment, label } from 'nanoviews'
import { startFocus } from '@b6x/nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Popover } from '@b6x/nanoviews/components/Popover'
import { Radio } from '@b6x/nanoviews/components/Radio'

interface RoomPickerProps {
  rooms: string[]
  $room: WritableSignal<string>
}

export const RoomPicker = component$(({ rooms, $room }: RoomPickerProps) => {
  const $button = signal<HTMLButtonElement | null>(null)
  const $open = signal(false)

  return (
    fragment(
      Button({
        ref: $button,
        onClick() {
          $open(!$open())
        },
        'aria-haspopup': 'dialog',
        'aria-expanded': $open
      })(
        $room
      ),
      Popover({
        open: $open,
        anchor: $button,
        onOpen: startFocus,
        onCancel() {
          $open(false)
        },
        role: 'dialog',
        'aria-label': 'Room'
      })(
        ...rooms.map(room => (
          label()(
            Radio({
              name: 'room',
              checked: toggleOf($room, room)
            }),
            room
          )
        ))
      )
    )
  )
})
```

- Under a search field a list stays at its start, as focus starts on the field, and under a finger on the popover. The [`WithSearch` story](Popover.stories.ts) scrolls to what is chosen after `startFocus`: `popover.querySelector('label:has(:checked)')?.scrollIntoView({ block: 'nearest' })`.
- As the popover turns back on its way out, `onOpen` comes once more, with no `onClose` before it.
- `autoFocus` on a control starts focus there, under a finger too, and a field with it raises the on-screen keyboard. It goes without `startFocus`, which would take focus from it.

## Motion

The motion is the application's too. A popover that closes stays over the page while it leaves, with `data-hiding`, until the transitions and the animations which that starts have run. The way in is an animation:

```css
.popover {
  animation: FadeIn 200ms;
}

.popover[data-hiding] {
  transition: opacity 200ms;
  opacity: 0;
}

@keyframes FadeIn {
  from {
    opacity: 0;
  }
}
```

A way in by `@starting-style` plays twice in Safari 27, which starts it again at the end of any transition of an element that turns over at the edge of the window.

## Styles

It brings its place, and takes off the ring round the popover itself, which is a place to start from and not a control, unless it is a stop of Tab. The look is that of the browser until the application draws its own.

In one that is a grid the rows stand at its start, as Safari before 27 would stretch them over the whole window. A row that is to fill a popover with a height of its own is `1fr`.

| Selector | What it finds |
|----------|---------------|
| `:popover-open` | The popover while it is open, its way out included. |
| `[data-hiding]` | The popover on its way out. |
| `[aria-expanded=true]` | The button while the popover is open, where the application says so, as in the example. |
