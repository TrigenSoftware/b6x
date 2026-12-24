# TextInput

A line of text or a number: the native `<input>`. While `busy` it is read-only and keeps focus.

## Usage

```tsx
import { useState } from 'react'
import { TextInput } from '@b6x/react/components/TextInput'
import styles from './PlantSearch.module.css'

export function PlantSearch() {
  const [search, setSearch] = useState('')

  return (
    <TextInput
      className={styles.search}
      type='search'
      value={search}
      onChange={event => setSearch(event.target.value)}
      placeholder='Basil'
      aria-label='Search plants'
    />
  )
}
```

The [hook](../../hooks/README.md#usetextstate) `useTextState` gives the state together with `value` and `onChange`, and [`useNumberState`](../../hooks/README.md#usenumberstate) does it for a number, with `type='number'` too:

```tsx
import { TextInput } from '@b6x/react/components/TextInput'
import { useNumberState } from '@b6x/react/hooks'

export function PotSize() {
  // `undefined` while there is no number in the field
  const [size, , sizeProps] = useNumberState(12)

  return (
    <>
      <TextInput
        {...sizeProps}
        min={1}
        aria-label='Size of the pot in centimetres'
      />
      {size === undefined ? 'How large is the pot?' : `A pot of ${size} cm`}
    </>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'text' \| 'email' \| 'password' \| 'tel' \| 'url' \| 'search' \| 'number'` | `'text'` | What is typed in it. |
| `busy` | `boolean` | `false` | An answer is on its way: the field is read-only, and keeps focus and its place in the Tab order. A `disabled` one is never busy. |

All other props are those of the native `<input>` and go to it, `className` and `ref` too. `aria-disabled` is not among them: it is rendered from `busy`.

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
- The browser may still write a value into a busy field, such as an autofill. No handler hears of it, and a field with a `value` goes back to its own.
