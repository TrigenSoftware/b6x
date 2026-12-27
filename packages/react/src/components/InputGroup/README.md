# InputGroup

A control with something laid over its edges, such as an icon at its start, or a unit or a button that clears it at its end. The control stays the field, with its own look and states: a press on an icon lands in it, and a press on a button leaves focus in it.

## Usage

```tsx
import { useRef, useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { InputGroup } from '@b6x/react/components/InputGroup'
import { TextInput } from '@b6x/react/components/TextInput'
import styles from './PlantSearch.module.css'

export function PlantSearch() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState('')
  const onClear = () => {
    // The button goes away with the text, so the field takes focus first
    inputRef.current?.focus()
    setSearch('')
  }

  return (
    <InputGroup
      className={styles.search}
      start={<span aria-hidden>🔍</span>}
      end={search && (
        <Button
          onClick={onClear}
          aria-label='Clear'
        >
          ×
        </Button>
      )}
    >
      <TextInput
        ref={inputRef}
        type='search'
        value={search}
        onChange={event => setSearch(event.target.value)}
        aria-label='Search plants'
      />
    </InputGroup>
  )
}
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

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `start` | `ReactNode` | | What lies over the start of the control, such as an icon. |
| `end` | `ReactNode` | | What lies over its end, such as a unit or a button that clears it. |
| `children` | `ReactNode` | | The control, its only child. |

All other props go to the `<span>` round them, `className` and `ref` too.

## Styles

It brings the layout: `start` and `end` over the control, centred along its height. The group is as wide as its control, and when the application gives it a width, the control follows.

| Selector | What it finds |
|----------|---------------|
| `[data-part=start]`, `[data-part=end]` | What lies over the start and the end. It is not seen while it is empty. |
| `:has(> [data-part=end]:not(:empty)) > input` | The control while there is something over its end, for one that needs its room only then. |

Where `start` or `end` is wider than what it holds, `text-align` places words alone in it, and `justify-content` an element.

A press goes through an icon or a unit to the control. A button, a link or a field there takes its own.

## Notes

- A button that goes away with what it acts on, such as Clear here, gives focus to the control first. Otherwise focus would go with it.
- Over a [`TextArea`](../TextArea/README.md) `start` and `end` stand in the middle of its height too. With `align-self: start` and a `block-size` as tall as a field of one line they keep to its first.
- The keyboard goes from the control to the button in `end` by Tab.
- In a [form](../Form/README.md) the control in the group is a `FormControl`, and a button that changes it a `FormButton`. The button of a password is ready made: a [`PasswordGroup`](../PasswordGroup/README.md).
