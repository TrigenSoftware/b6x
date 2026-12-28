# InputGroup

A control with something laid over its edges, such as an icon at its start, or a unit or a button that clears it at its end. The control stays the field, with its own look and states: a press on an icon lands in it, and a press on a button leaves focus in it. With `as` it is a label too, and the words in it name the control.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$, span, if_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { InputGroup } from '@b6x/nanoviews/components/InputGroup'
import { TextInput } from '@b6x/nanoviews/components/TextInput'
import styles from './PlantSearch.module.css'

export const PlantSearch = component$(() => {
  const $input = signal<HTMLInputElement | null>(null)
  const $search = signal('')

  return (
    InputGroup({
      class: styles.search,
      start: span({
        'aria-hidden': 'true'
      })(
        '🔍'
      ),
      end: if_($search)(() => (
        Button({
          onClick() {
            // The button goes away with the text, so the field takes focus first
            $input()?.focus()
            $search('')
          },
          'aria-label': 'Clear'
        })(
          '×'
        )
      ))
    })(
      TextInput({
        ref: $input,
        type: 'search',
        value: $search,
        'aria-label': 'Search plants'
      })
    )
  )
})
```

The group lays `start` and `end` over the edges of the control. How far they stand from the edge and the room for them in the control are the application's, since it knows their sizes:

```css
.search > [data-part=start] {
  margin-inline-start: 12px;
}

.search > [data-part=end] {
  margin-inline-end: 8px;
}

.search > input {
  padding-block: 8px;
  padding-inline: 40px;
}

/* The browser's own button that clears a search */
.search > input::-webkit-search-cancel-button {
  display: none;
}
```

### As a label

Words that name the control, such as those of "Water every 7 days", are its label, and a press on them leads into it:

```ts
import { component$, label } from 'nanoviews'
import { InputGroup } from '@b6x/nanoviews/components/InputGroup'
import { TextInput } from '@b6x/nanoviews/components/TextInput'
import styles from './WateringInterval.module.css'

export const WateringInterval = component$(() => (
  InputGroup({
    class: styles.interval,
    as: label,
    start: 'Water every',
    end: 'days'
  })(
    TextInput({
      name: 'interval',
      inputMode: 'numeric',
      defaultValue: '7'
    })
  )
))
```

How wide the words are depends on the language, so no padding of the control fits them. They stand in a row with it, which is the application's too:

```css
.interval {
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 8px;
}

.interval > input {
  grid-column: 2;
}

.interval > [data-part=end] {
  grid-column: 3;
}
```

Such a group holds nothing else to press: a label is of the first control in it, and the words of a button would go into the name. Words beside an icon in `start` or `end` go in a `span`, or Firefox reads them together with the next ones: "Water everydays". In a [form](../Form/README.md) it is the label of its field with `FormLabel` in `as`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | `span` | What it renders: `label` where its words name the control, or a `FormLabel` in a form. |
| `start` | `Child` | | What lies over the start of the control, such as an icon. |
| `end` | `Child` | | What lies over its end, such as a unit or a button that clears it. |

All other props go to the element, `class` and `ref` too. Its only child is the control.

## Styles

It brings the layout: `start` and `end` over the control, centred along its height. The group is as wide as its control, and when the application gives it a width, the control follows.

| Selector | What it finds |
|----------|---------------|
| `[data-part=start]`, `[data-part=end]` | What lies over the start and the end. It is not seen while it is empty. |
| `:has(> [data-part=end]:not(:empty)) > input` | The control while there is something over its end, for one that needs its room only then. |

Where `start` or `end` is wider than what it holds, `text-align` places words alone in it, and `justify-content` an element.

A press goes through an icon or words to the control under them. On words that the application lays beside the control, and on a padding round it, focus stays where it is. A button, a link or a field in `start` or `end` takes its own press, and so does what opens from there over the page, such as a [`Dialog`](../Dialog/README.md) or a [`Tooltip`](../Tooltip/README.md).

## Notes

- A button that goes away with what it acts on, such as Clear here, gives focus to the control first. Otherwise focus would go with it.
- Over a [`TextArea`](../TextArea/README.md) `start` and `end` stand in the middle of its height too. With `align-self: start` and a `block-size` as tall as a field of one line they keep to its first.
- The keyboard goes from the control to the button in `end` by Tab.
- In a [form](../Form/README.md) the control in the group is a `FormControl`, and a button that changes it a `FormButton`. The button of a password is ready made: a [`PasswordGroup`](../PasswordGroup/README.md).
