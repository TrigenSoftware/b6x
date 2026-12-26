# DatePicker

A day in the application's own words, such as "Today". It is for a day that is nearly always the one it starts on, such as the day a plant was watered. The native field lies over the words unseen: a press opens the calendar of the system, and the arrows move the day.

## Usage

The children are the day in words. The application writes them from the same day that it gives to the field:

```ts
import { signal } from 'nanoviews/store'
import { component$, time } from 'nanoviews'
import { DatePicker } from '@b6x/nanoviews/components/DatePicker'
import styles from './WateredOn.module.css'

const FORMAT = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC'
})

interface WateredOnProps {
  /** The day it starts on, such as `2026-10-31` */
  today: string
}

export const WateredOn = component$(({ today }: WateredOnProps) => {
  const $value = signal(today)
  // Emptied, it is the day it starts on again
  const $day = () => $value() || today

  return (
    DatePicker({
      class: styles.day,
      max: today,
      value: $value,
      'aria-label': 'Watered on'
    })(
      time({
        dateTime: $day
      })(
        () => ($day() === today ? 'Today' : FORMAT.format(new Date($day())))
      )
    )
  )
})
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: it keeps focus and refuses a press and the keys that would change the day or open the calendar. A `disabled` one is never busy. |

`class`, `style` and `hidden` go to the whole. All other props are those of a [`DateInput`](../DateInput/README.md) and go to the field, `ref` too. There is no `type`: it is always a day.

## Keyboard

| Key | What it does |
|-----|--------------|
| Tab | Goes to the day and on from it: it is one stop, and not one for each part of the date. |
| Space, Enter, Alt+↓ | Opens the calendar. |
| ← → | The day before, the day after. |
| ↑ ↓ | A week before, a week after. |
| Escape | Closes the calendar alone. A dialog around it stays open. |

The arrows never go past `min` and `max`.

## Styles

It brings the field over the words, the cursor, and the focus ring of the browser round the whole. All of the whole is pressed, its padding too, so the application draws it as it likes:

```css
.day {
  gap: 8px;
  border-radius: 24px;
  background: #eee;
  padding: 12px 16px;
}

.day:focus-within {
  background: #ddd;
}

@media (hover: hover) {
  .day:hover {
    background: #ddd;
  }
}
```

The children stand in a row, each an item of it. Words with an element among them go in one `span`: `span()('Watered ', time({ dateTime: $day })('today'))`. Without it the spaces between them are lost, and the `gap` of the row comes instead.

| Selector | What it finds |
|----------|---------------|
| `:has(> :disabled)` | The whole while the field is `disabled`. |
| `:has(> [aria-disabled=true])` | The whole while it is `busy`. |

## Notes

- Where the calendar has a way to empty the field, such as Reset on an iPhone, the value comes as `''`. In the example it is the day it starts on again.
- The calendar of a phone lets a day outside `min` and `max` be chosen, so the application checks the day.
- A screen reader says the name of the field and its day. To say the day in the same words that are seen, name the field by them with `aria-labelledby`.
