# FilePicker

Files that a person chooses or drops, in the application's own words and look, such as a zone that a photo is dropped on. The native field lies over them unseen, so all of it is pressed and takes a drop.

## Usage

```tsx
import { useState } from 'react'
import { FilePicker } from '@b6x/react/components/FilePicker'
import { FormControl, FormField, FormLabel, FormMessage, FormRefusal } from '@b6x/react/components/Form'
import styles from './PhotoField.module.css'

const MAX_SIZE = 5_000_000

/** The photo of a plant, in a `Form` */
export function PhotoField() {
  const [photo, setPhoto] = useState<File>()
  const [refused, setRefused] = useState<File[]>()

  return (
    <FormField>
      <FormLabel>Photo</FormLabel>
      <FormControl
        className={styles.photo}
        as={FilePicker}
        accept='image/*'
        maxSize={MAX_SIZE}
        onChange={(event) => {
          setPhoto(event.target.files?.[0])
          setRefused(undefined)
        }}
        onRefuse={setRefused}
      >
        {photo ? photo.name : 'Choose one, or drop it here'}
      </FormControl>
      <FormMessage>
        {refused && <FormRefusal of={refused}>Choose an image of up to 5 MB</FormRefusal>}
      </FormMessage>
    </FormField>
  )
}
```

```css
.photo {
  border: 2px dashed #888;
  border-radius: 12px;
  padding: 32px 16px;
  inline-size: 320px;
}

.photo:has([data-dragover]) {
  border-color: #2e7d32;
  background: #e8f5e9;
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | required | What the application says of the files, such as "Choose a photo, or drop it here". |
| `maxSize` | `number` | | The most a file may weigh, in bytes. |
| `busy` | `boolean` | `false` | An answer is on its way: it keeps focus and its place in the Tab order, and refuses a press and a drop. A `disabled` one is never busy. |
| `onRefuse` | `(refused: File[], taken: File[]) => void` | | Told of the files that are not taken: those over `maxSize`, and those dropped that are not in `accept`. The others of the same choice, which are taken, come after them. |

`className`, `style` and `hidden` go to the whole. All other props are those of a [`FileInput`](../FileInput/README.md) and go to the field, `ref` too, and what it takes and refuses is as there.

## Styles

It brings the field over the words, the cursor, and the focus ring of the browser round the whole. All else is the application's.

The children stand in a row, each an item of it. Words with an element among them go in one `<span>`: `<span>Choose a photo, or <b>drop it here</b></span>`. Without it the spaces between them are lost, and the `gap` of the row comes instead.

| Selector | What it finds |
|----------|---------------|
| `:has([data-dragover])` | The whole while files are over it, unless it is `busy` or `disabled`. |
| `:has(:disabled)` | The whole while the field is `disabled`. |
| `:has([aria-disabled=true])` | The whole while it is `busy`. |

## Notes

- To let go of a file, the application drops its own: `setPhoto(undefined)`. Where the form sends the field as it is, empty the field too: `inputRef.current.value = ''`.
- To show a photo before it is sent, give it an address by the [hook](../../hooks/README.md#usefileurl) `useFileUrl`.
- Nothing in it is pressed but the field, so a button, such as Remove, stands beside it. A [`FileDropZone`](../FileDropZone/README.md) round them takes a drop for it anywhere.
- The words are a part of the name of the field. In a [`FormField`](../Form/README.md) they follow its label.
