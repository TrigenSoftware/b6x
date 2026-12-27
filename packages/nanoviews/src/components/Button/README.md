# Button

A button, or a link that looks like one. It has a place for an icon before and after its words, and a `busy` state for the time an answer is on its way: the button keeps focus and refuses a press.

## Usage

```ts
import type { Accessor } from 'nanoviews/store'
import { a, component$, fragment, span } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import styles from './PlantActions.module.css'

interface PlantActionsProps {
  $saving: Accessor<boolean>
  onSave(): void
}

export const PlantActions = component$(({ $saving, onSave }: PlantActionsProps) => (
  fragment(
    Button({
      class: styles.button,
      busy: $saving,
      start: span({
        'aria-hidden': 'true'
      })(
        '✓'
      ),
      onClick: onSave
    })(
      'Save'
    ),
    Button({
      class: styles.button,
      as: a,
      href: '/plants/basil'
    })(
      'Open'
    )
  )
))
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | `button` | What it renders: `a` for a link, or a component, such as the link of a router. |
| `type` | `Signalish<'button' \| 'submit' \| 'reset'>` | `'button'` | What a press does to the form around. It submits nothing unless this says so. Another element in `as` gets no `type` by itself. |
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: the button keeps focus and refuses a press. A `disabled` one is never busy. |
| `start` | `Child` | | What stands before its words, such as an icon. |
| `end` | `Child` | | What stands after its words, such as a count. |

All other props go to the element, `class` and `ref` too. `aria-disabled` is not among them: it is rendered from `busy`.

## Busy

A button that turns `disabled` as its work starts loses focus. A `busy` one keeps focus and its place in the Tab order, and is announced as unavailable. It refuses:

- a click, and with it Enter, Space and the submit of a form by Enter in a field;
- a middle click, which would open a link in a new tab;
- the focus that a press would give it, so the second press of a double one leaves focus where the first one sent it.

A change in the state of a button in focus is not heard everywhere, so say what the page waits for in a [`Status`](../Status/README.md). A button that waits together with its form is a [`FormButton`](../Form/README.md).

## Styles

It brings the layout of its contents, in a row and centred, and the cursor of its state. The look is that of the browser until the application draws its own.

Each child is an item of that row. Words with an element among them, such as a number in bold or a [`VisuallyHidden`](../VisuallyHidden/README.md), go in one `span`: `span()('Show ', b()('24'), ' more')`. Without it the spaces between them are lost, and the `gap` of the row comes instead. Words beside an icon in `start` or `end` go in one too, or Firefox reads them together with the next ones: "Comments3".

| Selector | What it finds |
|----------|---------------|
| `[data-part=start]`, `[data-part=end]` | The place before and after the words. It is there only while it is filled. |
| `:disabled` | The button while it is `disabled`. |
| `[aria-disabled=true]` | The button while it is `busy`. |

Where `start` or `end` is wider than what it holds, `text-align` places words alone in it, and `justify-content` an element.

The gap round `start` and `end` and the size of an icon there are the application's:

```css
.button {
  gap: 8px;
  border: 0;
  border-radius: 8px;
  background: #2e7d32;
  padding: 8px 16px;
  text-decoration: none;
  color: white;
  font: inherit;
}

.button > [data-part=start] {
  margin-inline-start: -4px;
}

.button:disabled,
.button[aria-disabled=true] {
  opacity: 0.6;
}
```
