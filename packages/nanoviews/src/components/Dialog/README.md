# Dialog

A modal dialog: the native `<dialog>` with its `open` in the hands of its owner. The page behind it is out of reach and does not scroll, focus goes back to what opened it, and it waits for its way out before it closes. Its title and a Close stand in a `DialogHeader`, a `DialogCloseButton` asks it to close as Escape does, and with a `DialogHandle` a finger pulls it away, as [a sheet](#a-sheet) of a phone.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$, form, fragment, h2 } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Dialog, DialogCloseButton, DialogHeader } from '@b6x/nanoviews/components/Dialog'
import { TextInput } from '@b6x/nanoviews/components/TextInput'
import styles from './AddPlant.module.css'

interface AddPlantProps {
  onAdd(name: string): void
}

export const AddPlant = component$(({ onAdd }: AddPlantProps) => {
  const $open = signal(false)
  const $name = signal('')
  const close = () => {
    $open(false)
  }

  return (
    fragment(
      Button({
        onClick() {
          $open(true)
        },
        'aria-haspopup': 'dialog'
      })(
        'Add a plant'
      ),
      Dialog({
        class: styles.dialog,
        open: $open,
        onClose: close,
        'aria-labelledby': 'add-title'
      })(
        DialogHeader({
          class: styles.header
        })(
          h2({
            id: 'add-title'
          })(
            'Add a plant'
          ),
          DialogCloseButton({
            as: Button,
            'aria-label': 'Close'
          })(
            '×'
          )
        ),
        form({
          onSubmit(event) {
            event.preventDefault()
            onAdd($name())
            close()
          }
        })(
          TextInput({
            value: $name,
            'aria-label': 'Name'
          }),
          Button({
            type: 'submit'
          })(
            'Add'
          )
        )
      )
    )
  )
})
```

```css
.header {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}
```

Its children are in the page only while it is open. What they show is needed until `onClose`: cleared together with `open`, it would go from a dialog still on its way out.

A question that waits for an answer is the same dialog with `role='alertdialog'`, and the id of its text in `aria-describedby`.

## Props

### Dialog

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `Signalish<boolean>` | required | Whether it is open. One that closes itself while this stays `true` comes back. |
| `closedBy` | `Signalish<'any' \| 'closerequest' \| 'none'>` | `'closerequest'` | What closes it besides its owner, see [Closing](#closing). |
| `autoFocus` | `Signalish<boolean>` | `false` | Focus starts on the dialog itself, and not on the first control in it. |
| `onCancel` | `(event: Event) => void` | | It is asked to close. With `event.preventDefault()` it stays. |
| `onClose` | `(event: Event) => void` | | It has closed, its way out included, whoever closed it. Focus is back by then. |

All other props go to the `<dialog>`, `class` and `ref` too. Give it a name, by `aria-labelledby` or `aria-label`.

### DialogHeader

It has no props of its own. It takes those of a `<div>`, `class` and `ref` too.

### DialogCloseButton

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | required | The button that it renders, such as `Button`. |

All other props are those of the component in `as` and go to it. Pressed, it asks the dialog to close, unless its `onClick` prevents the default.

### DialogHandle

It has no props of its own. It takes those of a `<div>`, `class` and `ref` too.

## Closing

| `closedBy` | What closes it |
|------------|----------------|
| `closerequest` | Escape and the back gesture of a phone. |
| `any` | The same, and a press on the backdrop. |
| `none` | Nothing but its owner, as while a save that cannot be called back is on its way. |

`onCancel` comes first, as it is asked to close, and may prevent it, however many times in a row. The native dialog alone closes in Chrome and Firefox after several Escapes, whatever its owner says. A dialog that is not prevented leaves by itself, and `onClose` comes at the end, where its owner sets `open` to `false`.

A `DialogCloseButton`, such as Close or Cancel, asks the same as Escape: `onCancel` hears of its press, and while `closedBy` is `none` nothing comes of it. What is no button asks so by `requestClose(element)` of `@b6x/nanoviews`, with the dialog or anything in it: a press on the dark around a photo does in a [photo viewer](../Carousel/README.md#a-photo-viewer).

What it stands in may be hidden while it is open, as a bar that only a phone has is once the phone is turned, and the dialog goes out of sight with that. It is asked to close then too: a modal that nobody sees would keep the page out of reach. One that stays, as `closedBy` is `none` or `onCancel` prevents that, is back with its place.

A `<form method='dialog'>` in it closes it once it is sent, by its way out too, and the `value` of the pressed button is its `returnValue`. That is no question: neither `onCancel` nor `closedBy` hears of it, and `event.preventDefault()` in the `onSubmit` of the form keeps it open.

`onClose` comes after its owner has closed it as well. So a press that calls the same handler itself, rather than ask, runs it twice. Setting `open` to `false` again changes nothing, but a step back in the history would be made twice.

## Focus

- With a mouse and a keyboard focus starts on the first control below the `DialogHeader`, and in it only where there is none below. In a group of radios that is the checked one. `autoFocus: true` on another control starts it there, and on the dialog itself starts it on the dialog.
- Under a finger focus starts on the dialog, so that a field does not raise the on-screen keyboard over half of it. A checked radio raises none: a dialog that would start on one does so under a finger too, with no focus ring, and a long list opens at what is chosen.
- A field in a dialog takes no `autoFocus`: under a finger the keyboard would come with it. A button brings none: with `autoFocus: true` on its Cancel a question starts there under a finger too.
- What takes focus is scrolled into view, and long words over it go out of sight. With `autoFocus: true` on the dialog itself it opens at their start.
- While a part of the dialog is loading, mark it `aria-busy`: focus waits on the dialog for what it starts with, and does not go to a control below that part. Take the mark off once the part has come, as focus waits for as long as it is there. A [`SwapPlaceholder`](../Swap/README.md) stays in the page, so the mark goes on the `Swap`: `Swap({ 'aria-busy': () => !$rooms() })`.
- As it closes, focus goes back to what opened it. Under a finger a field does not get it back, as the keyboard would come again: the dialog around takes it, if there is one.
- To send focus elsewhere after that, such as to the plant that has just been added, call its `focus()` in `onClose`: focus is back by then, and the page in reach. A dialog taken out of the page while it is open has no `onClose`, as when a plant is deleted on its own page: what takes the place of that page takes focus itself.

Contents that change while the dialog is open, as at the next step of a form, may go with the button that has focus, and leave focus to nobody. Once the new ones are in the page, `startFocus` starts focus anew, by the same rules as at the opening:

```ts
import { type Accessor, is, signal } from 'nanoviews/store'
import { component$, div, if_ } from 'nanoviews'
import { startFocus } from '@b6x/nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Dialog } from '@b6x/nanoviews/components/Dialog'
import { TextInput } from '@b6x/nanoviews/components/TextInput'

interface MovePlantProps {
  $open: Accessor<boolean>
  onClose(): void
  onMove(room: string, note: string): void
}

export const MovePlant = component$(({ $open, onClose, onMove }: MovePlantProps) => {
  const $dialog = signal<HTMLDialogElement | null>(null)
  const $step = signal(1)
  const $room = signal('')
  const $note = signal('')
  const showStep = (next: number) => {
    $step(next)
    startFocus($dialog()!)
  }

  return (
    Dialog({
      ref: $dialog,
      open: $open,
      onClose() {
        onClose()
        $step(1)
      },
      'aria-label': 'Move the plant'
    })(
      if_(is($step, 1))(
        () => (
          div()(
            TextInput({
              value: $room,
              'aria-label': 'Room'
            }),
            Button({
              onClick() {
                showStep(2)
              }
            })(
              'Next'
            )
          )
        ),
        () => (
          div()(
            TextInput({
              value: $note,
              'aria-label': 'Note'
            }),
            Button({
              onClick() {
                showStep(1)
              }
            })(
              'Back'
            ),
            Button({
              onClick() {
                onMove($room(), $note())
              }
            })(
              'Move'
            )
          )
        )
      )
    )
  )
})
```

It takes the options of `focus()` as well: with `{ preventScroll: true }` what is scrolled stays where it is. It knows nothing of `autoFocus`: a control with that takes focus as it comes, and needs no `startFocus`, which would take it away.

## Motion

The motion is the application's. A dialog that closes is still open while it leaves, with `data-hiding`, and it closes once the transitions and the animations which that starts have run. With no motion it closes at once.

```css
.dialog,
.dialog::backdrop {
  transition: opacity 200ms;
}

.dialog[data-hiding],
.dialog[data-hiding]::backdrop {
  opacity: 0;
}

@starting-style {
  .dialog[open],
  .dialog[open]::backdrop {
    opacity: 0;
  }
}
```

## A sheet

A sheet of a phone is the same dialog with a `DialogHandle` in it. A finger pulls it down, by the handle or by anything else in it, and a far pull or a flick asks it to close, as Escape does:

```ts
import type { Accessor } from 'nanoviews/store'
import { component$, h2, p } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Dialog, DialogCloseButton, DialogHandle } from '@b6x/nanoviews/components/Dialog'
import styles from './CareSheet.module.css'

interface CareSheetProps {
  $open: Accessor<boolean>
  onClose(): void
}

export const CareSheet = component$(({ $open, onClose }: CareSheetProps) => (
  Dialog({
    class: styles.sheet,
    open: $open,
    closedBy: 'any',
    onClose,
    'aria-labelledby': 'care-title'
  })(
    DialogHandle({
      class: styles.handle
    }),
    h2({
      id: 'care-title'
    })(
      'Basil'
    ),
    p()('Likes light and warmth. Water it every other day.'),
    DialogCloseButton({
      as: Button
    })(
      'Close'
    )
  )
))
```

```css
.sheet {
  transition: translate 300ms;
  margin-block-end: 0;
  box-sizing: border-box;
  inline-size: 100%;
  max-inline-size: 640px;
}

.sheet[data-hiding] {
  translate: 0 100%;
}

@starting-style {
  .sheet[open] {
    translate: 0 100%;
  }
}

.handle {
  margin-inline: auto;
  border-radius: 2px;
  background: #888;
  block-size: 4px;
  inline-size: 40px;
}

@media (width >= 600px) {
  .handle {
    display: none;
  }
}
```

- The pull is the `translate` of the dialog. With a transition of `translate` it goes on from where the finger has left it, away or back.
- While the handle is hidden, as here on a wide screen, the dialog is not pulled.
- What takes the finger itself keeps it: a list that still scrolls up, a slider, text that is being selected, a map with `touch-action: none`. The handle always pulls.
- Pulled away it leaves with `data-hiding=pulled`, and goes on down by itself, whatever way out the application draws. So a dialog that fades at a press keeps from that here, with `[data-hiding=pulled] { opacity: 1 }`.
- Not everyone can drag, so give the dialog a button that closes it too.

## Styles

It brings the lock of the page while it is open, and takes off the ring round the dialog itself, which is a place to start from and not a control. The look, the size and the place are those of the browser until the application draws its own.

In one that is a grid the rows stand at its start, as Safari before 27 would stretch them over the whole window. A row that is to fill a dialog with a height of its own is `1fr`.

| Selector | What it finds |
|----------|---------------|
| `[open]` | The dialog while it is open, its way out included. |
| `::backdrop` | What lies between it and the page. |
| `[data-hiding]` | The dialog on its way out. |
| `[data-hiding=pulled]` | The same, after a finger has pulled it away. |
| `[data-part=header]` | Its `DialogHeader`. |

The scrollbar of the page goes while the dialog is open, and the page keeps the room of it, so nothing moves sideways. What the application fixes to the right edge of the window keeps it too, with `margin-right: var(--dialogSizeScrollbar, 0)`.

## Notes

- Safari on an iPhone moves the page for a field that the on-screen keyboard would cover, and the dialog puts it back as it leaves. What scrolls the page goes to `onClose`: a smooth scroll already on its way would stop.
- What a person must reach while it is open stands in it, as all else is out of reach: a [`Tooltip`](../Tooltip/README.md) of a control in it, and a [`Toaster`](../Toaster/README.md) for its own messages.
- Photos over the page are a dialog with a [`Carousel`](../Carousel/README.md#a-photo-viewer) in it.
