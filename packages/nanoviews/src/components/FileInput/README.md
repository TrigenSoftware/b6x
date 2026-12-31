# FileInput

Files that a person chooses or drops: the native field, which also holds a choice to its limits. A file that is too large, or one that is dropped and is not in `accept`, is refused at once, and what was chosen before stays. While `busy` it keeps focus and refuses a press and a drop.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$, p, if_ } from 'nanoviews'
import { FileInput } from '@b6x/nanoviews/components/FileInput'
import { FormControl, FormField, FormLabel, FormMessage, FormRefusal } from '@b6x/nanoviews/components/Form'

const MAX_SIZE = 5_000_000

/** The photo of a plant, in a `Form` */
export const PhotoField = component$(() => {
  const $photo = signal<File>()
  const $refused = signal<File[]>()

  return (
    FormField()(
      FormLabel()('Photo'),
      FormControl({
        as: FileInput,
        accept: 'image/*',
        maxSize: MAX_SIZE,
        onChange(event) {
          $photo(event.target.files![0])
          $refused(undefined)
        },
        onRefuse: $refused
      }),
      if_($photo)(
        $chosen => p()(() => $chosen().name)
      ),
      FormMessage()(
        if_($refused)($files => (
          FormRefusal({
            of: $files
          })(
            'Choose an image of up to 5 MB'
          )
        ))
      )
    )
  )
})
```

A button, or an item of a [menu](../Menu/README.md), opens a field that is `hidden`:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { FileInput } from '@b6x/nanoviews/components/FileInput'

interface PhotoButtonProps {
  onChoose(photo: File): void
}

export const PhotoButton = component$(({ onChoose }: PhotoButtonProps) => {
  const $input = signal<HTMLInputElement | null>(null)

  return (
    fragment(
      Button({
        onClick() {
          $input()?.click()
        }
      })(
        'Add a photo'
      ),
      FileInput({
        ref: $input,
        hidden: true,
        accept: 'image/*',
        onChange(event) {
          onChoose(event.target.files![0])
        }
      })
    )
  )
})
```

## Several files

With `multiple` a new choice takes the place of the one before it, as in any browser. To add to it, the application keeps the files itself:

```ts
import { signal } from 'nanoviews/store'
import { component$, fragment, li, ul, for_ } from 'nanoviews'
import { FileInput } from '@b6x/nanoviews/components/FileInput'

export const PlantPhotos = component$(() => {
  const $photos = signal<File[]>([])

  return (
    fragment(
      FileInput({
        multiple: true,
        accept: 'image/*',
        onChange(event) {
          $photos([...$photos(), ...event.target.files!])
        },
        'aria-label': 'Photos'
      }),
      ul()(
        for_($photos, photo => photo)((_$photo, _$index, photo) => (
          li()(photo.name)
        ))
      )
    )
  )
})
```

- A row goes by the file itself, `photo => photo`: one that is chosen twice says the same of itself.
- Its index, by which it goes without that, will not do once a file may be let go of. The next one takes its row over, with its button, and [`useSecondPressGuard`](../../hooks/README.md#usesecondpressguard) does not tell them apart: a double press on Remove lets go of two.
- Where a number or a string has to tell a file from another, as in a record of how each upload goes, `getFileKey` of `@b6x/nanoviews` gives it one. That stays for as long as the file is held, and the address of a file that is saved already is given back as it is.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `maxSize` | `Signalish<number>` | | The most a file may weigh, in bytes. |
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: the field keeps focus and its place in the Tab order, and refuses a press and a drop. A `disabled` one is never busy. |
| `onRefuse` | `(refused: File[], taken: File[]) => void` | | Told of the files that are not taken: those over `maxSize`, and those dropped that are not in `accept`. The others of the same choice, which are taken, come after them. |

All other props are those of the native `<input>` and go to it, `class` and `ref` too, with `accept`, `multiple` and `onChange` among them. It takes no `value`, `defaultValue`, `readOnly` and `onInput`, which mean nothing on files, and `aria-disabled` is rendered from `busy`.

## What it takes

- `onChange` hears only of files that are taken. Where none is, the field goes back to what it held, and `onChange` hears of nothing.
- With `multiple` the files that fit are taken, and the others go to `onRefuse` after that. Without it the first one that fits is taken.
- `accept` holds what is dropped too: by itself it narrows only the window of the system.
- A file that is let go of beside the field is opened by the browser, unless the application calls [`useFileDropGuard`](../../hooks/README.md#usefiledropguard).
- A file chosen again is a change too, as the application may have let go of it since. A window closed without a choice leaves everything as it was.
- Why a file is refused is for the application to say, in its own words. One over `maxSize` is told by its `size`, and any other is not in `accept`. In a [`FormRefusal`](../Form/README.md#refusal) they are announced each time, the same ones too.

## Styles

It brings the cursor of its state, its button included. The look is that of the browser until the application draws its own.

| Selector | What it finds |
|----------|---------------|
| `::file-selector-button` | The button in it. |
| `[data-dragover]` | The field while files are over it, unless it is `busy` or `disabled`. |
| `:disabled` | The field while it is `disabled`. |
| `[aria-disabled=true]` | The field while it is `busy`. |
| `[aria-invalid=true]` | The field while its files are wrong, as its [`FormField`](../Form/README.md) says. |

The words in the field are those of the browser and cannot be changed. In words and a look of the application's own it is a [`FilePicker`](../FilePicker/README.md). A place round it that takes a drop for it, such as a frame with a photo and its buttons, is a [`FileDropZone`](../FileDropZone/README.md).
