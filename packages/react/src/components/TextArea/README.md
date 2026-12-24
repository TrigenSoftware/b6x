# TextArea

Lines of text: the native `<textarea>`. While `busy` it is read-only and keeps focus.

## Usage

```tsx
import { useState } from 'react'
import { TextArea } from '@b6x/react/components/TextArea'
import styles from './PlantNote.module.css'

export function PlantNote() {
  const [note, setNote] = useState('')

  return (
    <TextArea
      className={styles.note}
      rows={4}
      value={note}
      onChange={event => setNote(event.target.value)}
      placeholder='New leaves this week'
      aria-label='Note'
    />
  )
}
```

The [hook](../../hooks/README.md#usetextstate) `useTextState` gives the state together with `value` and `onChange`:

```tsx
import { TextArea } from '@b6x/react/components/TextArea'
import { useTextState } from '@b6x/react/hooks'

const LIMIT = 280

export function ShortNote() {
  const [note, , noteProps] = useTextState('')

  return (
    <>
      <TextArea
        {...noteProps}
        maxLength={LIMIT}
        aria-label='Note'
      />
      {`${LIMIT - note.length} left`}
    </>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `boolean` | `false` | An answer is on its way: the field is read-only, and keeps focus and its place in the Tab order. A `disabled` one is never busy. |

All other props are those of the native `<textarea>` and go to it, `className` and `ref` too. `aria-disabled` is not among them: it is rendered from `busy`.

## Styles

It brings the cursor of its state and nothing else. The look is that of the browser until the application draws its own.

| Selector | What it finds |
|----------|---------------|
| `:disabled` | The field while it is `disabled`. |
| `[aria-disabled=true]` | The field while it is `busy`. It is `:read-only` too then. |
| `[aria-invalid=true]` | The field while what is in it is wrong, as its [`FormField`](../Form/README.md) says. |

Where the browser has `field-sizing`, CSS alone makes it grow with its text, here between two heights. It needs a width then, or it would be only as wide as its text too:

```css
.note {
  box-sizing: border-box;
  min-block-size: 4lh;
  max-block-size: 12lh;
  inline-size: 100%;
  resize: none;
  field-sizing: content;
}
```

## Notes

- While `busy` its keys are still heard, as they change nothing: a handler that acts on one, such as Ctrl+Enter to send, checks `busy` itself.
- The browser may still write a value into a busy field. No handler hears of it, and a field with a `value` goes back to its own.
