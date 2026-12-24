# TextInput

A line of text or a number: the native `<input>`. While `busy` it is read-only and keeps focus.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$ } from 'nanoviews'
import { TextInput } from '@b6x/nanoviews/components/TextInput'
import styles from './PlantSearch.module.css'

export const PlantSearch = component$(() => {
  const $search = signal('')

  return TextInput({
    class: styles.search,
    type: 'search',
    value: $search,
    placeholder: 'Basil',
    'aria-label': 'Search plants'
  })
})
```

The signal in `value` holds what is typed, and what is written to it comes into the field. For a number the signal keeps the text, and the number is derived from it:

```ts
import { computed, signal } from 'nanoviews/store'
import { component$, fragment } from 'nanoviews'
import { TextInput } from '@b6x/nanoviews/components/TextInput'

export const PotSize = component$(() => {
  const $text = signal('12')
  // `NaN` while there is no number in the field
  const $size = computed(() => parseFloat($text()))

  return (
    fragment(
      TextInput({
        type: 'number',
        min: 1,
        value: $text,
        'aria-label': 'Size of the pot in centimetres'
      }),
      () => (isNaN($size()) ? 'How large is the pot?' : `A pot of ${$size()} cm`)
    )
  )
})
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `Signalish<'text' \| 'email' \| 'password' \| 'tel' \| 'url' \| 'search' \| 'number'>` | `'text'` | What is typed in it. |
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: the field is read-only, and keeps focus and its place in the Tab order. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `class` and `ref` too. `aria-disabled` is not among them: it is rendered from `busy`.

A day or a time is a [`DateInput`](../DateInput/README.md), and a file a [`FileInput`](../FileInput/README.md): they are not among the types here, as a busy one would still take a value.

## Styles

It brings the cursor of its state and nothing else. The look is that of the browser until the application draws its own.

| Selector | What it finds |
|----------|---------------|
| `:disabled` | The field while it is `disabled`. |
| `[aria-disabled=true]` | The field while it is `busy`. It is `:read-only` too then. |
| `[aria-invalid=true]` | The field while what is in it is wrong, as its [`FormField`](../Form/README.md) says. |

```css
.search {
  border: 1px solid #888;
  border-radius: 8px;
  padding: 8px 12px;
}

.search[aria-invalid=true] {
  border-color: #c62828;
}
```

## Notes

- What lies over the field, such as an icon or a button that clears it, goes in an [`InputGroup`](../InputGroup/README.md), and the button that shows a password in a [`PasswordGroup`](../PasswordGroup/README.md).
- While `busy` its keys are still heard, as they change nothing: a handler that acts on one, such as Enter to search, checks `busy` itself.
- The browser may still write a value into a busy field, such as an autofill. No handler hears of it, and a field with a signal in `value` goes back to its own.
