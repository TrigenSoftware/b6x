# DateInput

A day, a time or both, typed in or chosen in a calendar: the native field. While `busy` it keeps focus and refuses what would change it or open its calendar.

## Usage

```tsx
import { useState } from 'react'
import { DateInput } from '@b6x/react/components/DateInput'
import styles from './PlantedOn.module.css'

interface PlantedOnProps {
  /** The last day that may be chosen, such as `2026-10-31` */
  today: string
}

export function PlantedOn({ today }: PlantedOnProps) {
  const [day, setDay] = useState('')

  return (
    <DateInput
      className={styles.day}
      value={day}
      max={today}
      onChange={event => setDay(event.target.value)}
      aria-label='Planted on'
    />
  )
}
```

The [hook](../../hooks/README.md#usetextstate) `useTextState` gives the state together with `value` and `onChange`:

```tsx
import { DateInput } from '@b6x/react/components/DateInput'
import { useTextState } from '@b6x/react/hooks'

export function WaterAt() {
  const [time, , timeProps] = useTextState('08:00')

  return (
    <>
      <DateInput
        {...timeProps}
        type='time'
        aria-label='Water at'
      />
      {time && `Every day at ${time}`}
    </>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'date' \| 'time' \| 'datetime-local'` | `'date'` | What is chosen: a day, a time or both. |
| `busy` | `boolean` | `false` | An answer is on its way: the field keeps focus and its place in the Tab order, and refuses a press and the keys that would change it or open its calendar. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `className` and `ref` too, with `min`, `max` and `step` among them. It takes no `readOnly`, which no browser keeps to on a date, and `aria-disabled` is rendered from `busy`.

The value is that of the browser, whatever the person sees:

| `type` | Value |
|--------|-------|
| `date` | `2026-10-31` |
| `time` | `10:30` |
| `datetime-local` | `2026-10-31T10:30` |

It is `''` until all parts of it are there. A month and a week are not among the types: in Firefox, and in Safari on a Mac, that is a line of text.

## Styles

It brings the cursor of its state, and the height of an empty field on an iPhone. The look is that of the browser until the application draws its own.

| Selector | What it finds |
|----------|---------------|
| `:disabled` | The field while it is `disabled`. |
| `[aria-disabled=true]` | The field while it is `busy`. |
| `[aria-invalid=true]` | The field while its value is wrong, as its [`FormField`](../Form/README.md) says. |

```css
.day {
  appearance: none;
  border: 1px solid #888;
  border-radius: 8px;
  padding: 8px 12px;
}
```

## Notes

- A day that is nearly always the one it starts on, such as today, reads better in words: that is a [`DatePicker`](../DatePicker/README.md).
- The calendar of a phone lets a day outside `min` and `max` be chosen, so the application checks the value.
- The keys that a busy field lets through, such as Tab, still reach their handlers.
- On an iPhone a press on the label of a busy field opens its calendar all the same. No handler hears of the choice, and a field with a `value` goes back to its own. A [`FormLabel`](../Form/README.md) refuses that press.
