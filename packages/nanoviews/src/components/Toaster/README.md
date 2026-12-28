# Toaster

Where the messages that come over the page by themselves stand, such as "Saved". A `Toast` in it is read by a screen reader as it comes, leaves by itself after its time or at a press of a `ToastButton`, and a finger flicks it aside.

## Usage

Render the `Toaster` once, near the end of the page, and without any toast too: what comes into it later is heard. The list of the messages is the application's, and each leaves it in `onClose`:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, li, trackById, ul, for_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Toast, ToastButton, Toaster } from '@b6x/nanoviews/components/Toaster'
import styles from './Garden.module.css'

interface Message {
  id: number
  text: string
  onUndo?(): void
}

export const Garden = component$(() => {
  const $messages = signal<Message[]>([])
  const $plants = signal(['Basil', 'Mint'])
  const say = (message: Omit<Message, 'id'>) => {
    $messages([
      ...$messages(),
      {
        ...message,
        id: ($messages().at(-1)?.id ?? 0) + 1
      }
    ])
  }

  return (
    fragment(
      ul()(
        for_($plants, plant => plant)((_$plant, _$index, plant) => (
          li()(
            plant,
            Button({
              onClick() {
                const plants = $plants()

                $plants(plants.filter(other => other !== plant))
                say({
                  text: `${plant} is deleted`,
                  onUndo() {
                    $plants(plants)
                  }
                })
              }
            })(
              'Delete'
            )
          )
        ))
      ),
      Button({
        onClick() {
          say({
            text: 'The garden is saved'
          })
        }
      })(
        'Save'
      ),
      Toaster({
        class: styles.toaster,
        duration: 5000,
        'aria-label': 'Messages'
      })(
        for_($messages, trackById)(($message, _$index, id) => {
          // A message stays as it came
          const { text, onUndo } = $message()

          return (
            Toast({
              class: styles.toast,
              // One with something to press waits for the person
              duration: onUndo && Infinity,
              onClose() {
                $messages($messages().filter(message => message.id !== id))
              }
            })(
              text,
              onUndo && ToastButton({
                as: Button,
                onClick: onUndo
              })(
                'Undo'
              ),
              ToastButton({
                as: Button,
                'aria-label': 'Close'
              })(
                '×'
              )
            )
          )
        })
      )
    )
  )
})
```

## Props

### Toaster

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `duration` | `Signalish<number>` | `Infinity` | How long each toast in it stays, in milliseconds, unless it has a `duration` of its own. |

All other props go to the `<section>`, `class` and `ref` too, but for `popover`, which it sets itself. Give it a name, by `aria-label`.

### Toast

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `duration` | `Signalish<number>` | that of the `Toaster` | How long it stays, in milliseconds. With `Infinity` it stays until a person sends it away. |
| `onClose` | `() => void` | required | It has left, its way out included: take it out of the list. |

All other props go to the `<div>`, `class` and `ref` too. A toast with `role='alert'` breaks into what a screen reader is reading, and the others wait for the end of it.

### ToastButton

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | required | The button that it renders, such as `Button`. |

All other props are those of the component in `as` and go to it. Pressed, it sends its toast away, unless its `onClick` prevents the default.

## How long a toast stays

- A mouse or focus in any of the toasts holds them all, and so does a page that nobody sees. After that the time starts anew.
- As the words of a toast change, such as a count of the same messages, its time starts anew too. So one that counts down in words does not go by itself.
- A toast with something to press, or with bad news, takes `Infinity`: not everyone reads it or gets to a button in time.
- Under a finger it follows a pull to either side. Let go of far enough or with a flick it goes on that way, and otherwise it comes back.

## Focus

A press on a button of a toast leaves focus where it was, in a field too. From the keyboard focus goes on to the next toast as one leaves, and from the last one back to where it came from.

## Styles

It brings a place over everything in the page, which lets a press between the toasts through to the page. Where the toasts stand, in what order, how many are seen on a phone and how they look is the application's:

```css
.toaster {
  inset-block: auto 16px;
}

.toast {
  transition: opacity 200ms, translate 200ms;
  margin-block-start: 8px;
  border-radius: 8px;
  background: #222;
  padding: 8px 12px;
  color: white;
}

.toast[data-hiding] {
  opacity: 0;
}

@starting-style {
  .toast {
    opacity: 0;
    translate: 0 16px;
  }
}
```

| Selector | What it finds |
|----------|---------------|
| `[data-hiding]` | A toast on its way out. It stays in its place for as long as the transitions on that run. |
| `[data-hiding=left]`, `[data-hiding=right]` | The same, after a finger has pulled it aside. It goes on that way by itself. |

## Notes

- A dialog puts the page out of reach, and the toasts of the page with it. A [`Dialog`](../Dialog/README.md) that has something to say while it is open has a `Toaster` in it.
- What a person has to answer is not a toast but a question in a dialog.
