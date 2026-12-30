# Toolbar

Controls that act together on one thing, such as those over a text or a photo. They are one stop of the Tab key, and the arrows go from one to the next.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, img } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Toolbar } from '@b6x/nanoviews/components/Toolbar'
import styles from './PhotoEditor.module.css'

export interface PhotoEditorProps {
  src: string
}

export const PhotoEditor = component$(({ src }: PhotoEditorProps) => {
  const $turns = signal(0)
  const $mirrored = signal(false)

  return (
    fragment(
      img({
        style: () => ({
          rotate: `${$turns() * 90}deg`,
          scale: $mirrored() ? '-1 1' : '1'
        }),
        src,
        alt: ''
      }),
      Toolbar({
        class: styles.tools,
        'aria-label': 'Photo'
      })(
        Button({
          onClick() {
            $turns($turns() + 1)
          }
        })(
          'Rotate'
        ),
        Button({
          onClick() {
            $mirrored(!$mirrored())
          },
          'aria-pressed': $mirrored
        })(
          'Mirror'
        ),
        Button({
          disabled: () => !$turns(),
          onClick() {
            $turns($turns() - 1)
          }
        })(
          'Undo'
        )
      )
    )
  )
})
```

The last press on "Undo" disables it, and the browser takes focus from a disabled button. The toolbar gives it to the tool in the same place, so the keyboard goes on from there. A tool that goes from the page hands focus on in the same way.

## Props

It has no props of its own. It takes those of a `<div>`, but for `role` and `tabIndex`. Give it a name, by `aria-label` or `aria-labelledby`. With `aria-orientation='vertical'` the tools are a column, and the arrows up and down go through them.

## Keyboard

| Key | What it does |
|-----|--------------|
| Tab | Goes to the tool that had focus last, the first one to begin with, and from there out of the toolbar. |
| ← → | The tool before and the next one, and round. In a column those are ↑ and ↓. One that is disabled or hidden is passed over. |
| Home, End | The first tool and the last. |

Its tools are the links, buttons, checkboxes and file inputs in it. A text field, a select, a range and a group of radios take the arrows themselves: each has a stop of the Tab key of its own there, and the arrows pass over it.

## Styles

It brings none. The application lays the tools in a row and draws the one that is on:

```css
.tools {
  display: flex;
  gap: 4px;
}

.tools > [aria-pressed=true] {
  background: #c8e6c9;
}
```

| Selector | What it finds |
|----------|---------------|
| `:disabled` | A tool that has nothing to do now, such as "Undo". |
| `[aria-pressed=true]` | A tool that is on. The application gives it `aria-pressed`. |

## Notes

- It is for three tools or more. Two buttons are found sooner as two stops of the Tab key.
- A press on a tool takes focus from the text that it changes, unless `onMouseDown` of the toolbar calls `preventDefault()`.
- A [`MenuTrigger`](../Menu/README.md) in a column opens its menu by ↑ and ↓. Home and End lead on from it.
