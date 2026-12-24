# Checkbox

A checkbox: the native one, which may also be mixed. While `busy` it keeps focus and refuses a press.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, label, p, if_ } from 'nanoviews'
import { Checkbox } from '@b6x/nanoviews/components/Checkbox'
import styles from './Reminders.module.css'

export const Reminders = component$(() => {
  const $reminded = signal(false)

  return (
    fragment(
      label()(
        Checkbox({
          class: styles.checkbox,
          checked: $reminded
        }),
        'Remind me to water'
      ),
      if_($reminded)(() => p()('Every day at 8:00'))
    )
  )
})
```

The signal in `checked` holds whether it is ticked, and what is written to it ticks or clears it.

A mixed one stands for a group of boxes, some of them ticked. A press ticks it:

```ts
import { signal } from 'nanoviews/store'
import { Indeterminate, component$, fieldset, label, legend } from 'nanoviews'
import { Checkbox } from '@b6x/nanoviews/components/Checkbox'

const PHOTOS = ['Basil', 'Mint', 'Thyme']

export const PhotoChoice = component$(() => {
  const $chosen = signal<string[]>([])

  return (
    fieldset()(
      legend()('Photos'),
      label()(
        Checkbox({
          checked: () => $chosen().length === PHOTOS.length || ($chosen().length > 0 && Indeterminate),
          onChange(event) {
            $chosen(event.target.checked ? PHOTOS : [])
          }
        }),
        'All photos'
      ),
      ...PHOTOS.map(photo => (
        label()(
          Checkbox({
            checked: () => $chosen().includes(photo),
            onChange(event) {
              const others = $chosen().filter(other => other !== photo)

              $chosen(event.target.checked ? [...others, photo] : others)
            }
          }),
          photo
        )
      ))
    )
  )
})
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `checked` | `Signalish<boolean \| typeof Indeterminate>` | | Whether it is ticked. `Indeterminate`, from `nanoviews`, is the third state: a screen reader says "mixed". |
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: it keeps focus and its place in the Tab order, and refuses a press, that of its label too. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `class` and `ref` too. It takes no `readOnly`, which does nothing on a checkbox, and `aria-disabled` is rendered from `busy`.

## Styles

It brings the cursor of its state, and keeps its size beside long words. The look is that of the browser until the application draws its own, by `accent-color` or from nothing:

```css
.checkbox {
  display: inline-grid;
  place-content: center;
  appearance: none;
  border: 2px solid #888;
  border-radius: 4px;
  block-size: 20px;
  inline-size: 20px;
}

.checkbox:is(:checked, :indeterminate) {
  border-color: #2e7d32;
  background: #2e7d32;
  color: white;
}

.checkbox:checked::before {
  content: '✓';
}

.checkbox:indeterminate::before {
  content: '–';
}
```

| Selector | What it finds |
|----------|---------------|
| `:checked` | The checkbox while it is ticked. |
| `:indeterminate` | The checkbox while it is mixed. |
| `:disabled` | The checkbox while it is `disabled`. |
| `[aria-disabled=true]` | The checkbox while it is `busy`. |
| `[aria-invalid=true]` | The checkbox while its answer is wrong, as its [`FormField` or `FormFieldset`](../Form/README.md) says. |

## Notes

- Its name is its `<label>`, round it or by `for`. In a `FormField` it is a [`FormLabel`](../Form/README.md).
- A group of them that answers one question stands in a `<fieldset>`, or in a form in a [`FormFieldset`](../Form/README.md).
