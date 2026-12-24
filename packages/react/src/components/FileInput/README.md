# FileInput

Files that a person chooses or drops: the native field, which also holds a choice to its limits. A file that is too large, or one that is dropped and is not in `accept`, is refused at once, and what was chosen before stays. While `busy` it keeps focus and refuses a press and a drop.

## Usage

```tsx
import { useState } from 'react'
import { FileInput } from '@b6x/react/components/FileInput'

const MAX_SIZE = 5_000_000

export function PlantPhoto() {
  const [photo, setPhoto] = useState<File>()
  const [refused, setRefused] = useState(false)

  return (
    <>
      <FileInput
        accept='image/*'
        maxSize={MAX_SIZE}
        onChange={(event) => {
          setPhoto(event.target.files?.[0])
          setRefused(false)
        }}
        onRefuse={() => setRefused(true)}
        aria-label='Photo'
      />
      {photo && <p>{photo.name}</p>}
      {refused && <p role='alert'>Choose an image of up to 5 MB</p>}
    </>
  )
}
```

With `multiple` a new choice takes the place of the one before it, as in any browser. To add to it, the application keeps the files itself:

```tsx
import { useState } from 'react'
import { FileInput } from '@b6x/react/components/FileInput'

export function PlantPhotos() {
  const [photos, setPhotos] = useState<File[]>([])

  return (
    <>
      <FileInput
        multiple
        accept='image/*'
        onChange={event => setPhotos([...photos, ...event.target.files!])}
        aria-label='Photos'
      />
      <ul>
        {photos.map((photo, index) => (
          <li key={index}>{photo.name}</li>
        ))}
      </ul>
    </>
  )
}
```

A button, or an item of a [menu](../Menu/README.md), opens a field that is `hidden`:

```tsx
import { useRef } from 'react'
import { Button } from '@b6x/react/components/Button'
import { FileInput } from '@b6x/react/components/FileInput'

interface PhotoButtonProps {
  onChoose(photo: File): void
}

export function PhotoButton({ onChoose }: PhotoButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <Button onClick={() => inputRef.current?.click()}>Add a photo</Button>
      <FileInput
        ref={inputRef}
        hidden
        accept='image/*'
        onChange={event => onChoose(event.target.files![0])}
      />
    </>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `maxSize` | `number` | | The most a file may weigh, in bytes. |
| `busy` | `boolean` | `false` | An answer is on its way: the field keeps focus and its place in the Tab order, and refuses a press and a drop. A `disabled` one is never busy. |
| `onRefuse` | `(files: File[]) => void` | | Told of the files that are not taken: those over `maxSize`, and those dropped that are not in `accept`. |

All other props are those of the native `<input>` and go to it, `className` and `ref` too, with `accept`, `multiple` and `onChange` among them. It takes no `value`, `defaultValue`, `readOnly` and `onInput`, which mean nothing on files, and `aria-disabled` is rendered from `busy`.

## What it takes

- `onChange` hears only of files that are taken. Where none is, the field goes back to what it held, and `onChange` hears of nothing.
- With `multiple` the files that fit are taken, and the others go to `onRefuse` after that. Without it the first one that fits is taken.
- `accept` holds what is dropped too: by itself it narrows only the window of the system.
- A file chosen again is a change too, as the application may have let go of it since. A window closed without a choice leaves everything as it was.
- Why a file is refused is for the application to say, in its own words.

## Styles

It brings the cursor of its state, its button included. The look is that of the browser until the application draws its own.

| Selector | What it finds |
|----------|---------------|
| `::file-selector-button` | The button in it. |
| `[data-dragover]` | The field while files that it takes are over it. |
| `:disabled` | The field while it is `disabled`. |
| `[aria-disabled=true]` | The field while it is `busy`. |
| `[aria-invalid=true]` | The field while its files are wrong, as its [`FormField`](../Form/README.md) says. |

The words in the field are those of the browser and cannot be changed. In words and a look of the application's own it is a [`FilePicker`](../FilePicker/README.md).
