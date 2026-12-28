# Tooltip

A few words over the page at a control, such as the name of a button with an icon alone. They come as a mouse rests on the control, and at once as the keyboard moves focus to it.

## Usage

`anchor` is the control that it is about, and its children are the words. Put it right after the control:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, span } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Tooltip } from '@b6x/nanoviews/components/Tooltip'
import styles from './WaterButton.module.css'

interface WaterButtonProps {
  onWater(): void
}

export const WaterButton = component$(({ onWater }: WaterButtonProps) => {
  const $button = signal<HTMLButtonElement | null>(null)

  return (
    fragment(
      Button({
        ref: $button,
        onClick: onWater,
        'aria-label': 'Water basil'
      })(
        span({
          'aria-hidden': 'true'
        })(
          '💧'
        )
      ),
      Tooltip({
        class: styles.tooltip,
        anchor: $button
      })(
        'Water basil'
      )
    )
  )
})
```

It is seen and not heard. The control has a name of its own, `aria-label`, and what the tooltip adds to the name goes to the control's `aria-description`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `anchor` | `Signalish<HTMLElement \| null>` | required | The control that it is about: a signal in the `ref` of that. |
| `delay` | `Signalish<number>` | `300` | How long a mouse rests on the control before it shows, in milliseconds. From one control to the next there is no wait. |

All other props go to the `<div>`, `class` and `ref` too, but for `popover`, which it sets itself.

## When it shows

| What a person does | What the tooltip does |
|--------------------|-----------------------|
| Rests a mouse on the control | Shows after `delay`, and stays while the mouse is on the control or on the tooltip itself. From one to the other it has 300 ms. |
| Moves focus to the control by the keyboard | Shows at once, and stays until focus leaves. |
| Presses anything, or any key | Hides. |
| Presses Escape | Hides, and nothing else hears of the key: a dialog around stays open. |
| Touches the control with a finger | Nothing: a finger sees no tooltip. |

What a person cannot do without stands in the page and not in a tooltip.

## Styles

It brings its place: under the control, in the middle of it, and where the window has no room, over it or beside it. Another place is set by `position-area`, as that of a [`Popover`](../Popover/README.md#placement), and the gap is an `inset`:

```css
.tooltip {
  inset: 8px;
  animation: FadeIn 100ms;
  border: 0;
  border-radius: 6px;
  background: #222;
  padding: 4px 8px;
  color: white;
}

.tooltip[data-hiding] {
  transition: opacity 100ms;
  opacity: 0;
}

@keyframes FadeIn {
  from {
    opacity: 0;
  }
}
```

| Selector | What it finds |
|----------|---------------|
| `:popover-open` | The tooltip while it is shown, its way out included. |
| `[data-hiding]` | The tooltip on its way out. |

## Notes

- In a dialog it stands in the same dialog as its control: all outside of that is out of reach.
- A browser without anchor positioning, such as Safari 18, shows none.
- A control that has opened something, with `aria-expanded='true'`, shows none either, so that it does not lie over that.
