# Checkbox

A checkbox: the native one, which may also be mixed. While `busy` it keeps focus and refuses a press.

## Usage

```tsx
import { useState } from 'react'
import { Checkbox } from '@b6x/react/components/Checkbox'
import styles from './Reminders.module.css'

export function Reminders() {
  const [reminded, setReminded] = useState(false)

  return (
    <label>
      <Checkbox
        className={styles.checkbox}
        checked={reminded}
        onChange={event => setReminded(event.target.checked)}
      />
      Remind me to water
    </label>
  )
}
```

The [hook](../../hooks/README.md#usecheckboxstate) `useCheckboxState` gives the state together with `checked` and `onChange`:

```tsx
import { Checkbox } from '@b6x/react/components/Checkbox'
import { useCheckboxState } from '@b6x/react/hooks'

export function Reminders() {
  const [reminded, , remindedProps] = useCheckboxState(false)

  return (
    <>
      <label>
        <Checkbox {...remindedProps}/>
        Remind me to water
      </label>
      {reminded && <p>Every day at 8:00</p>}
    </>
  )
}
```

A mixed one stands for a group of boxes, some of them ticked. A press ticks it:

```tsx
import { useState } from 'react'
import { Checkbox, Indeterminate } from '@b6x/react/components/Checkbox'

const PHOTOS = ['Basil', 'Mint', 'Thyme']

export function PhotoChoice() {
  const [chosen, setChosen] = useState<string[]>([])
  const all = chosen.length === PHOTOS.length

  return (
    <fieldset>
      <legend>Photos</legend>
      <label>
        <Checkbox
          checked={all || (chosen.length > 0 && Indeterminate)}
          onChange={event => setChosen(event.target.checked ? PHOTOS : [])}
        />
        All photos
      </label>
      {PHOTOS.map(photo => (
        <label key={photo}>
          <Checkbox
            checked={chosen.includes(photo)}
            onChange={(event) => {
              const others = chosen.filter(other => other !== photo)

              setChosen(event.target.checked ? [...others, photo] : others)
            }}
          />
          {photo}
        </label>
      ))}
    </fieldset>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `checked` | `boolean \| typeof Indeterminate` | | Whether it is ticked. `Indeterminate`, from the entry of the component, is the third state: a screen reader says "mixed". |
| `busy` | `boolean` | `false` | An answer is on its way: it keeps focus and its place in the Tab order, and refuses a press, that of its label too. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `className` and `ref` too. It takes no `readOnly`, which does nothing on a checkbox, and `aria-disabled` is rendered from `busy`.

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

- Its name is its `<label>`, round it or by `htmlFor`. In a `FormField` it is a [`FormLabel`](../Form/README.md).
- A group of them that answers one question stands in a `<fieldset>`, or in a form in a [`FormFieldset`](../Form/README.md).
