# Radio

One choice of a few: the native radio, one of the group that its `name` makes. While `busy` it keeps focus and refuses a press.

## Usage

```ts
import { is, signal } from 'nanoviews/store'
import { component$, fieldset, label, legend } from 'nanoviews'
import { Radio } from '@b6x/nanoviews/components/Radio'
import styles from './PotSize.module.css'

const SIZES = ['Small', 'Medium', 'Large']

export const PotSize = component$(() => {
  const $size = signal('Small')

  return (
    fieldset()(
      legend()('Size of the pot'),
      ...SIZES.map(option => (
        label()(
          Radio({
            class: styles.radio,
            name: 'size',
            value: option,
            checked: is($size, option),
            onChange() {
              $size(option)
            }
          }),
          option
        )
      ))
    )
  )
})
```

One signal holds the choice of the whole group, and `is` tells each radio whether it is the chosen one.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: it keeps focus and its place in the Tab order, and refuses a press, that of its label too. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `class` and `ref` too, with `name`, `value` and `checked` among them. It takes no `readOnly`, which does nothing on a radio, and `aria-disabled` is rendered from `busy`.

## Keyboard

The keys are those of the browser: Tab goes to the chosen one of the group, and the arrows go from radio to radio and choose the one they come to. While the group is `busy`, an arrow still moves focus, and the choice stays.

## Styles

It brings the cursor of its state, and keeps its size beside long words. The look is that of the browser until the application draws its own, by `accent-color` or from nothing:

```css
.radio {
  appearance: none;
  border: 2px solid #888;
  border-radius: 50%;
  block-size: 20px;
  inline-size: 20px;
}

.radio:checked {
  border: 6px solid #2e7d32;
}
```

| Selector | What it finds |
|----------|---------------|
| `:checked` | The radio while it is chosen. |
| `:disabled` | The radio while it is `disabled`. |
| `[aria-disabled=true]` | The radio while it is `busy`. |
| `[aria-invalid=true]` | The radio while the answer is wrong, as its [`FormFieldset`](../Form/README.md) says. |

## Notes

- The name of the group is the `<legend>` of its `<fieldset>`. In a form it is a [`FormFieldset`](../Form/README.md), which joins a hint and a message to each of the radios.
