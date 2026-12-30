# RangeInput

A number between two others, set by moving a thumb along a line, such as a volume: the native range. While `busy` it keeps focus and refuses what would move its thumb.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$ } from 'nanoviews'
import { RangeInput } from '@b6x/nanoviews/components/RangeInput'
import styles from './Volume.module.css'

export const Volume = component$(() => {
  const $volume = signal('40')

  return RangeInput({
    class: styles.volume,
    value: $volume,
    'aria-label': 'Volume'
  })
})
```

The signal in `value` holds the number as text, and what is written to it moves the thumb. The line goes from 0 to 100 by whole numbers, unless `min`, `max` and `step` say otherwise, and where the number alone tells too little, `aria-valuetext` says it in words:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment } from 'nanoviews'
import { RangeInput } from '@b6x/nanoviews/components/RangeInput'

export const WaterAmount = component$(() => {
  const $litres = signal('0.5')

  return (
    fragment(
      RangeInput({
        min: 0.25,
        max: 2,
        step: 0.25,
        value: $litres,
        'aria-label': 'Water',
        'aria-valuetext': () => `${$litres()} litres`
      }),
      () => `${$litres()} l once a week`
    )
  )
})
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: the range keeps focus and its place in the Tab order, and refuses a press, a finger and the keys that would move its thumb. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `class` and `ref` too. It takes no `readOnly`, which does nothing on a range, and `aria-disabled` is rendered from `busy`.

## Styles

It brings the cursor of its state. The look is that of the browser until the application draws its own, by `accent-color` or from nothing. The part of the line up to the thumb is then a shadow of the thumb, cut at the edge of the line:

```css
.volume {
  appearance: none;
  border-radius: 8px;
  background: #ddd;
  overflow: hidden;
}

.volume::-webkit-slider-thumb {
  appearance: none;
  box-shadow: -100vi 0 0 calc(100vi - 8px) #a5d6a7;
  border-radius: 50%;
  background: #2e7d32;
  block-size: 16px;
  inline-size: 16px;
}

/* Firefox: in one rule the browsers would drop both */
.volume::-moz-range-thumb {
  box-shadow: -100vi 0 0 calc(100vi - 8px) #a5d6a7;
  border: 0;
  border-radius: 50%;
  background: #2e7d32;
  block-size: 16px;
  inline-size: 16px;
}
```

That line is as high as its thumb. A thinner one is an image that the thumb has for its border, one half of it on each side:

```css
.volume {
  appearance: none;
  background: none;
  block-size: 16px;
  overflow: hidden;
}

/* `calc(50% - 2px)` of the thumb stands over a line of 4px, and as much under it */
.volume::-webkit-slider-thumb {
  appearance: none;
  border-image: linear-gradient(90deg, #2e7d32 50%, #ddd 0) 0 1 / calc(50% - 2px) 100vi / 0 100vi;
  border-radius: 50%;
  background: #2e7d32;
  block-size: 16px;
  inline-size: 16px;
}

/* Firefox has both parts of a line itself */
.volume::-moz-range-progress {
  background: #2e7d32;
  block-size: 4px;
}

.volume::-moz-range-track {
  background: #ddd;
  block-size: 4px;
}

.volume::-moz-range-thumb {
  border: 0;
  border-radius: 50%;
  background: #2e7d32;
  block-size: 16px;
  inline-size: 16px;
}
```

Where the text runs from right to left, the shadow goes to the other side, `100vi`, and so does the gradient, `270deg`.

| Selector | What it finds |
|----------|---------------|
| `:disabled` | The range while it is `disabled`. |
| `[aria-disabled=true]` | The range while it is `busy`. |
| `[aria-invalid=true]` | The range while its number is wrong, as its [`FormField`](../Form/README.md) says. |

## Notes

- The bounds stand before a plain `value`: the browser holds it to the ones it has by then, and without any to 0 and 100. The value of a signal takes any order, and comes back once the bounds let it.
- It is never empty: with no number to start with, the thumb stands in the middle.
- It stands upright by `writing-mode: vertical-lr`, and goes from the bottom up with `direction: rtl`.
- The keys that a busy range lets through, such as Tab, still reach their handlers.
- The browser may still write a number into a busy range. No handler hears of it, and one with a signal in `value` goes back to its own.
