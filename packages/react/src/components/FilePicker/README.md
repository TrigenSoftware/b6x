# FilePicker

Files that a person chooses or drops, in the application's own words and look, such as a zone that a photo is dropped on. The native field lies over them unseen, so all of it is pressed and takes a drop.

## Usage

```tsx
import { useState } from 'react'
import { FilePicker } from '@b6x/react/components/FilePicker'
import styles from './PlantPhoto.module.css'

const MAX_SIZE = 5_000_000

export function PlantPhoto() {
  const [photo, setPhoto] = useState<File>()
  const [refused, setRefused] = useState(false)

  return (
    <>
      <FilePicker
        className={styles.photo}
        accept='image/*'
        maxSize={MAX_SIZE}
        onChange={(event) => {
          setPhoto(event.target.files?.[0])
          setRefused(false)
        }}
        onRefuse={() => setRefused(true)}
      >
        {photo ? photo.name : 'Choose a photo, or drop it here'}
      </FilePicker>
      {refused && <p role='alert'>Choose an image of up to 5 MB</p>}
    </>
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
| `onRefuse` | `(files: File[]) => void` | | Told of the files that are not taken: those over `maxSize`, and those dropped that are not in `accept`. |

`className` goes to the whole. All other props are those of a [`FileInput`](../FileInput/README.md) and go to the field, `ref` too, and what it takes and refuses is as there.

## Styles

It brings the field over the words, the cursor, and the focus ring of the browser round the whole. All else is the application's.

| Selector | What it finds |
|----------|---------------|
| `:has([data-dragover])` | The whole while files that it takes are over it. |
| `:has(:disabled)` | The whole while the field is `disabled`. |
| `:has([aria-disabled=true])` | The whole while it is `busy`. |

## Notes

- To let go of a file, the application drops its own: `setPhoto(undefined)`. Where the form sends the field as it is, empty the field too: `inputRef.current.value = ''`.
- To show a photo before it is sent, give it an address by the [hook](../../hooks/README.md#usefileurl) `useFileUrl`.
- Nothing in it is pressed but the field, so a button, such as Remove, stands beside it.
- The words are a part of the name of the field. In a [`FormField`](../Form/README.md) they follow its label.
