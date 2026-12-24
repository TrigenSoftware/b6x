# Select

One option of a list that a press opens: the native `<select>`. While `busy` it keeps focus and refuses what would change it or open its list.

## Usage

```tsx
import { useState } from 'react'
import { Select } from '@b6x/react/components/Select'
import styles from './PlantOrder.module.css'

export function PlantOrder() {
  const [order, setOrder] = useState('new')

  return (
    <Select
      className={styles.order}
      value={order}
      onChange={event => setOrder(event.target.value)}
      aria-label='Sort by'
    >
      <option value='new'>Newest first</option>
      <option value='name'>By name</option>
      <option value='water'>To water first</option>
    </Select>
  )
}
```

The [hook](../../hooks/README.md#usetextstate) `useTextState` gives the state together with `value` and `onChange`:

```tsx
import { Select } from '@b6x/react/components/Select'
import { useTextState } from '@b6x/react/hooks'

export function PlantPlace() {
  const [place, , placeProps] = useTextState('kitchen')

  return (
    <>
      <Select
        {...placeProps}
        aria-label='Where it stands'
      >
        <option value='kitchen'>Kitchen</option>
        <option value='balcony'>Balcony</option>
      </Select>
      {place === 'balcony' && 'Take it in before the frost'}
    </>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `boolean` | `false` | An answer is on its way: the select keeps focus and its place in the Tab order, and refuses a press and the keys that would change it or open its list. A `disabled` one is never busy. |

All other props are those of the native `<select>` and go to it, `className` and `ref` too. Its children are the options.

It takes no `multiple` and no `size`: a list that stands open in the page is another control. `aria-disabled` is rendered from `busy`.

## Styles

It brings the cursor of its state and nothing else. The look is that of the browser until the application draws its own.

| Selector | What it finds |
|----------|---------------|
| `:disabled` | The select while it is `disabled`. |
| `[aria-disabled=true]` | The select while it is `busy`. |
| `[aria-invalid=true]` | The select while what is chosen is wrong, as its [`FormField`](../Form/README.md) says. |

```css
.order {
  border: 1px solid #888;
  border-radius: 8px;
  padding: 8px 12px;
}
```

An arrow of the application's own lies over the select in the `end` of an [`InputGroup`](../InputGroup/README.md), and a press on it opens the list:

```tsx
import { InputGroup } from '@b6x/react/components/InputGroup'
import { type SelectProps, Select } from '@b6x/react/components/Select'
import styles from './ArrowSelect.module.css'

export function ArrowSelect({ children, ...props }: SelectProps) {
  return (
    <InputGroup
      className={styles.root}
      end={<span aria-hidden>▾</span>}
    >
      <Select {...props}>{children}</Select>
    </InputGroup>
  )
}
```

```css
.root > select {
  appearance: none;
  padding-inline-end: 32px;
}

.root > [data-part=end] {
  margin-inline-end: 12px;
}
```

## Notes

- The keys that a busy select lets through, such as Tab, still reach their handlers.
- On an iPhone a press on the label of a busy select opens its list all the same. No handler hears of the choice, and a select with a `value` goes back to its own. A [`FormLabel`](../Form/README.md) refuses that press.
