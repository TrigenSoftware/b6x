# FileDropZone

A place that takes files for a field: a frame with a photo and its buttons, or a whole form. A drop anywhere in it is a choice of that field, and what stands in it is pressed as anywhere. What is pressed whole, and has nothing else in it to press, is a [`FilePicker`](../FilePicker/README.md) alone.

## Usage

A field in a frame, with its photo and a button that lets go of it:

```ts
import { signal, when } from 'nanoviews/store'
import { component$, img, if_ } from 'nanoviews'
import { fileUrl } from '@nano_kit/platform-web'
import { Button } from '@b6x/nanoviews/components/Button'
import { FileDropZone } from '@b6x/nanoviews/components/FileDropZone'
import { FilePicker } from '@b6x/nanoviews/components/FilePicker'
import { FormControl, FormField, FormLabel, FormMessage, FormRefusal } from '@b6x/nanoviews/components/Form'
import styles from './PhotoField.module.css'

const MAX_SIZE = 5_000_000

/** The photo of a plant, in a `Form` */
export const PhotoField = component$(() => {
  const $input = signal<HTMLInputElement | null>(null)
  const $photo = signal<File>()
  const $refused = signal<File[]>()
  const $src = fileUrl($photo)

  return (
    FormField()(
      FormLabel()('Photo'),
      FileDropZone({
        class: styles.zone,
        input: $input
      })(
        if_($src)(
          () => img({
            src: $src,
            alt: 'The plant',
            draggable: 'false'
          })
        ),
        FormControl({
          ref: $input,
          class: styles.choose,
          as: FilePicker,
          accept: 'image/*',
          maxSize: MAX_SIZE,
          onChange(event) {
            $photo(event.target.files![0])
            $refused(undefined)
          },
          onRefuse: $refused
        })(
          when($src, 'Choose another one', 'Choose one, or drop it here')
        ),
        if_($src)(() => (
          Button({
            onClick() {
              $photo(undefined)
              $input()?.focus()
            }
          })(
            'Remove'
          )
        ))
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

```css
.zone {
  border: 2px dashed #888;
  border-radius: 12px;
  padding: 16px;
}

.zone[data-dragover] {
  border-color: #2e7d32;
  background: #e8f5e9;
}

.choose {
  border: 1px solid;
  border-radius: 6px;
  padding: 4px 12px;
}
```

The field may be out of sight too, a [`FileInput`](../FileInput/README.md) that is `hidden`: a button opens it by `$input()?.click()`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `input` | `Signalish<HTMLInputElement \| null>` | required | The field that takes what is dropped: a [`FilePicker`](../FilePicker/README.md) or a [`FileInput`](../FileInput/README.md), in the zone or out of it. |

All other props are those of the native `<div>` and go to it, `class` and `ref` too.

## What it takes

- What the field takes, and as it does: by its `accept` and `maxSize`, one or several. The field tells of it by its own `onChange` and `onRefuse`.
- Nothing while the field is `busy` or `disabled`, and the cursor says so. Where there is room for no more photos, the field stays and is `disabled`. With no field in `input` the zone is a place like any other.
- Another field in the zone takes by itself what is dropped on that: files, or a text.
- A file that is let go of where nothing takes it is opened by the browser, unless the application calls [`useFileDropGuard`](../../hooks/README.md#usefiledropguard).

## Styles

It has no look of its own.

| Selector | What it finds |
|----------|---------------|
| `[data-dragover]` | The zone while files are over it, unless its field is `busy` or `disabled`. |

## Notes

- A drop is for a mouse alone, so a person can always choose by the field too, or by the button that opens it.
- A picture in the zone is `draggable: 'false'`. The browser drags one by itself, and may let it go as a file, which the field would take.
- A button that goes away as it is pressed, such as Remove, gives focus to what stays.
- The zone is lit under any files. Those that do not fit are refused as they are dropped, so that the application can say why: of files that are still dragged a browser tells little.
