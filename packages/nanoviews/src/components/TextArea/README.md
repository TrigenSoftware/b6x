# TextArea

Lines of text: the native `<textarea>`. While `busy` it is read-only and keeps focus.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment } from 'nanoviews'
import { TextArea } from '@b6x/nanoviews/components/TextArea'
import styles from './PlantNote.module.css'

const LIMIT = 280

export const PlantNote = component$(() => {
  const $note = signal('')

  return (
    fragment(
      TextArea({
        class: styles.note,
        rows: 4,
        maxLength: LIMIT,
        value: $note,
        placeholder: 'New leaves this week',
        'aria-label': 'Note'
      }),
      () => `${LIMIT - $note().length} left`
    )
  )
})
```

The signal in `value` holds what is typed, and what is written to it comes into the field. It takes no children, as the element itself does not.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: the field is read-only, and keeps focus and its place in the Tab order. A `disabled` one is never busy. |

All other props are those of the native `<textarea>` and go to it, `class` and `ref` too. `aria-disabled` is not among them: it is rendered from `busy`.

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
- The browser may still write a value into a busy field. No handler hears of it, and a field with a signal in `value` goes back to its own.
