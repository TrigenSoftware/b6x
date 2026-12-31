# Hooks

Hooks for the controls, for the components of your own and for the whole application. All of them have one entry, `@b6x/react/hooks`.

| Hook | What it does |
|------|--------------|
| [`useTextState`](#usetextstate) | Holds the text of a `TextInput`, a `TextArea`, a `Select` or a `DateInput`. |
| [`useNumberState`](#usenumberstate) | Holds the number of a `TextInput` or a `RangeInput`. |
| [`useCheckboxState`](#usecheckboxstate) | Holds whether a `Checkbox` is ticked. |
| [`useCheckboxGroupState`](#usecheckboxgroupstate) | Holds the ticked values of a group of `Checkbox`. |
| [`useRadioState`](#useradiostate) | Holds the chosen value of a group of `Radio`. |
| [`usePropState`](#usepropstate) | Holds what a component changes itself: the page of a `Carousel`, the tab of `Tabs`, whether a `Menu` is open. |
| [`useId`](#useid) | Gives the id that the parts of a component are wired by. |
| [`useHydrated`](#usehydrated) | Tells whether the browser has taken over what the server rendered. |
| [`useFileUrl`](#usefileurl) | Gives the address of a chosen file, to show it before it is sent. |
| [`useAudioRecorder`](#useaudiorecorder) | Records the microphone, such as for a voice note. |
| [`useLongPress`](#uselongpress) | Hears a finger that is held on an element. |
| [`useFileDropGuard`](#usefiledropguard) | Keeps the browser from opening a file that is let go of where nothing takes it. |
| [`useSecondPressGuard`](#usesecondpressguard) | Keeps the second press of a double one from what the first has brought under the pointer. |

## The state of a control

A control takes its native props, `value` or `checked` and `onChange`. For a state of its own, outside of any form library, there is a hook for each kind of value. It gives the props of the control, and then what `useState` does:

```tsx
import { Button } from '@b6x/react/components/Button'
import { Radio } from '@b6x/react/components/Radio'
import { TextInput } from '@b6x/react/components/TextInput'
import { useRadioState, useTextState } from '@b6x/react/hooks'

type Light = 'sun' | 'shade'

interface PlantFilterProps {
  onFilter(search: string, light: Light): void
}

export function PlantFilter({ onFilter }: PlantFilterProps) {
  const [searchProps, search, setSearch] = useTextState('')
  const [getLightProps, light] = useRadioState<Light>('sun')

  return (
    <>
      <TextInput
        {...searchProps}
        type='search'
        aria-label='Name of the plant'
      />
      <Button onClick={() => setSearch('')}>Clear</Button>
      <label>
        <Radio
          {...getLightProps('sun')}
          name='light'
        />
        Sun
      </label>
      <label>
        <Radio
          {...getLightProps('shade')}
          name='light'
        />
        Shade
      </label>
      <Button onClick={() => onFilter(search, light)}>Show</Button>
    </>
  )
}
```

| Hook | `initial` | The props | The value |
|------|-----------|-----------|-----------|
| `useTextState(initial)` | `string` | `value`, `onChange` | `string` |
| `useNumberState(initial?)` | `number` | `type`, `value`, `onChange` | `number \| undefined` |
| `useCheckboxState(initial)` | `boolean` | `checked`, `onChange` | `boolean` |
| `useCheckboxGroupState(initial)` | `string[]` | `getProps(value)`, which gives `value`, `checked`, `onChange` | `string[]` |
| `useRadioState(initial?)` | `string` | `getProps(value)`, which gives `value`, `checked`, `onChange` | `string`, or `undefined` while none is chosen |

`initial` is the value it starts with, or a function that gives it, as in `useState`. The setter is the one of `useState` too: it takes a value, or a function of the one before.

### useTextState

The text of a `TextInput`, a `TextArea` or a `Select`. The day of a `DateInput` is text too, such as `2026-10-31`. An empty control holds `''`.

An `onChange` of your own stands after the props and takes the place of theirs, so it calls theirs first:

```tsx
import { useState } from 'react'
import { TextInput } from '@b6x/react/components/TextInput'
import { useTextState } from '@b6x/react/hooks'

interface PlantNameProps {
  /** The names of the plants there are */
  taken: string[]
}

export function PlantName({ taken }: PlantNameProps) {
  const [nameProps, name] = useTextState('')
  const [left, setLeft] = useState(false)
  const refused = left && taken.includes(name)

  return (
    <>
      <TextInput
        {...nameProps}
        onChange={(event) => {
          nameProps.onChange(event)
          // The message goes as the name changes
          setLeft(false)
        }}
        onBlur={() => setLeft(true)}
        aria-label='Name of the plant'
        aria-invalid={refused}
      />
      {refused && <p role='alert'>There is such a plant already</p>}
    </>
  )
}
```

### useNumberState

The number of a `TextInput`. It is `undefined` while there is none in the field: while that is empty, or half typed, such as `-`. The setter takes `undefined` too, and empties the field. The props set `type='number'`, as a field of text tells no number:

```tsx
import { Button } from '@b6x/react/components/Button'
import { TextInput } from '@b6x/react/components/TextInput'
import { useNumberState } from '@b6x/react/hooks'

export function WateringDays() {
  const [daysProps, days, setDays] = useNumberState()

  return (
    <>
      <TextInput
        {...daysProps}
        min={1}
        aria-label='Days between waterings'
      />
      <Button onClick={() => setDays(7)}>Every week</Button>
      {days === undefined ? 'How often is it watered?' : `The next time is in ${days} days`}
    </>
  )
}
```

A [`RangeInput`](../components/RangeInput/README.md) takes the same props. It always has a number, so give the hook the one it starts with.

### useCheckboxState

Whether a `Checkbox` is ticked:

```tsx
import { Button } from '@b6x/react/components/Button'
import { Checkbox } from '@b6x/react/components/Checkbox'
import { useCheckboxState } from '@b6x/react/hooks'

interface GiveAwayProps {
  onGiveAway(): void
}

export function GiveAway({ onGiveAway }: GiveAwayProps) {
  const [agreedProps, agreed] = useCheckboxState(false)

  return (
    <>
      <label>
        <Checkbox {...agreedProps}/>
        Show my address to the new owner
      </label>
      <Button
        disabled={!agreed}
        onClick={onGiveAway}
      >
        Give the plant away
      </Button>
    </>
  )
}
```

### useCheckboxGroupState

The ticked values of a group of `Checkbox`, in the order they were ticked in: one hook for the whole group. In place of the props it gives a function that makes them for the checkbox of a value:

```tsx
import { Button } from '@b6x/react/components/Button'
import { Checkbox } from '@b6x/react/components/Checkbox'
import { useCheckboxGroupState } from '@b6x/react/hooks'

interface PlantsToWaterProps {
  plants: string[]
  onWater(plants: string[]): void
}

export function PlantsToWater({ plants, onWater }: PlantsToWaterProps) {
  const [getPlantProps, chosen] = useCheckboxGroupState([])

  return (
    <fieldset>
      <legend>Plants to water</legend>
      {plants.map(name => (
        <label key={name}>
          <Checkbox {...getPlantProps(name)}/>
          {name}
        </label>
      ))}
      <Button onClick={() => onWater(chosen)}>Water</Button>
    </fieldset>
  )
}
```

The setter takes the whole list, such as that of a checkbox for all of them, which is [mixed](../components/Checkbox/README.md#usage) while some are ticked. A type argument names the values, as in `useCheckboxGroupState<Light>([])`.

### useRadioState

The chosen value of a group of `Radio`: one hook for the whole group. In place of the props it gives a function that makes them for the radio of a value, such as `getLightProps('sun')` of the example above. The `name` that makes the radios a group is up to you.

The type argument names the values, as `Light` does there. Without `initial` none of them is chosen, and the value is `undefined` until one is.

## usePropState

A component that changes a state itself and leaves it to its owner has two props for that: the value, and the handler of its change, which is named after it. They are `index` and `onIndexChange` of a [`Carousel`](../components/Carousel/README.md), `value` and `onValueChange` of [`Tabs`](../components/Tabs/README.md), `open` and `onOpenChange` of a [`Menu`](../components/Menu/README.md). `usePropState` takes the name of the value and gives both, and then what `useState` does:

```tsx
import { Button } from '@b6x/react/components/Button'
import { Carousel } from '@b6x/react/components/Carousel'
import { usePropState } from '@b6x/react/hooks'

interface Photo {
  src: string
  alt: string
}

interface PlantPhotosProps {
  photos: Photo[]
}

export function PlantPhotos({ photos }: PlantPhotosProps) {
  const [carouselProps, index, setIndex] = usePropState('index', 0)

  return (
    <>
      <Carousel
        {...carouselProps}
        aria-label='Photos'
      >
        {photos.map(({ src, alt }) => (
          <img
            key={src}
            src={src}
            alt={alt}
          />
        ))}
      </Carousel>
      <Button
        disabled={index === photos.length - 1}
        onClick={() => setIndex(index + 1)}
      >
        Next
      </Button>
    </>
  )
}
```

| Argument | Type | Description |
|----------|------|-------------|
| `name` | `string` | The name of the value. A component of your own has any, as long as its handler is named alike: `chosen` and `onChosenChange`. |
| `initial` | `T \| (() => T)` | The value it starts with, or a function that gives it, as in `useState`. |

A type argument names the values, as in `usePropState<Light>('value', 'sun')`. `Tabs` take that as it is, while the setter of a `useState<Light>` does not pass the types of their `onValueChange`. A name other than `value` stands after it: `usePropState<Light[], 'chosen'>('chosen', [])`.

## useId

A component of your own that wires its parts by an id, such as a field and its hint, takes it from `useId`. Unlike the one of React, it takes the `id` of the consumer and gives it back, and makes one only where there is none. That one is the same on the server and in the browser:

```tsx
import { TextInput } from '@b6x/react/components/TextInput'
import { useId } from '@b6x/react/hooks'

interface HeightFieldProps {
  id?: string
  hint: string
}

export function HeightField({ id, hint }: HeightFieldProps) {
  const fieldId = useId(id)

  return (
    <>
      <label htmlFor={fieldId}>Height</label>
      <TextInput
        id={fieldId}
        type='number'
        aria-describedby={`${fieldId}-hint`}
      />
      <p id={`${fieldId}-hint`}>{hint}</p>
    </>
  )
}
```

## useHydrated

A server does not know what only the browser does, such as the time zone of the reader. What depends on that is drawn first as the server has drawn it, or React would throw it away and draw it anew. `useHydrated` is `false` on the server and in the render that hydrates, and `true` right after:

```tsx
import { useHydrated } from '@b6x/react/hooks'

interface WateredAtProps {
  dateTime: string
}

export function WateredAt({ dateTime }: WateredAtProps) {
  const hydrated = useHydrated()

  return (
    <time dateTime={dateTime}>
      {new Date(dateTime).toLocaleString('en', { timeZone: hydrated ? undefined : 'UTC' })}
    </time>
  )
}
```

What the browser renders itself later, such as the next page, is `true` from its first render. A [`Form`](../components/Form/README.md) asks for it by itself: it is `inert` until then.

## useFileUrl

A file that a person has chosen, or a note just recorded, is not on a server yet, so it has no address for a picture or a player. `useFileUrl` gives it one, to show it before it is sent:

```tsx
import { useState } from 'react'
import { FilePicker } from '@b6x/react/components/FilePicker'
import { useFileUrl } from '@b6x/react/hooks'

interface PlantPhotoProps {
  /** The address of the photo it has already */
  saved?: string
}

export function PlantPhoto({ saved }: PlantPhotoProps) {
  const [photo, setPhoto] = useState<File>()
  const src = useFileUrl(photo ?? saved)

  return (
    <>
      {src && (
        <img
          src={src}
          alt='The plant'
          width={320}
        />
      )}
      <FilePicker
        accept='image/*'
        onChange={event => setPhoto(event.target.files?.[0])}
      >
        {src ? 'Choose another photo' : 'Choose a photo'}
      </FilePicker>
    </>
  )
}
```

| Argument | Type | Description |
|----------|------|-------------|
| `file` | `Blob \| string \| null \| undefined` | The file, the address of one that is saved already, which it gives back as it is, or nothing. |

- It returns the address, for a `src` or a `href`, or `undefined` for nothing. The address is there before the page is drawn, and a photo does not blink as another one takes its place.
- The browser holds the file for as long as the component shows it. The address is good for this page alone: a form sends the file itself.
- Of several files, each is shown by a component of its own, with a hook of its own. Its `key` comes from [`getFileKey`](../components/FileInput/README.md#several-files).

## useAudioRecorder

Records the microphone, such as for a voice note. It has no button of its own: `toggle` goes to one of the application's, starts a recording and ends it. What has been recorded comes to `onRecord`:

```tsx
import { Button } from '@b6x/react/components/Button'
import { Status } from '@b6x/react/components/Status'
import { VisuallyHidden } from '@b6x/react/components/VisuallyHidden'
import { useAudioRecorder } from '@b6x/react/hooks'

const MAX_DURATION = 300

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export interface VoiceRecorderProps {
  onRecord(recording: Blob): void
}

export function VoiceRecorder({ onRecord }: VoiceRecorderProps) {
  const { recording, waiting, time, error, toggle } = useAudioRecorder({
    maxDuration: MAX_DURATION,
    onRecord
  })

  return (
    <>
      <Button
        busy={waiting}
        onClick={toggle}
      >
        {recording ? 'Stop' : 'Record'}
      </Button>
      {recording && <span>{`${formatTime(time)} of ${formatTime(MAX_DURATION)}`}</span>}
      <VisuallyHidden as={Status}>
        {recording && 'Recording'}
      </VisuallyHidden>
      {error && <p role='alert'>The note could not be recorded</p>}
    </>
  )
}
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxDuration` | `number` | `Infinity` | How long a recording may get, in seconds. It ends there by itself, and is a recording as any other. |
| `createMediaRecorder` | `(openMicrophone: () => Promise<MediaStream>) => MediaRecorderLike \| Promise<MediaRecorderLike>` | a `MediaRecorder` with the settings of the browser | What records the microphone: see [The file of a recording](#the-file-of-a-recording). |
| `onRecord` | `(recording: Blob) => void` | required | A recording is made. |

It returns an `AudioRecorderStore`, which a component of your own may take whole in a prop:

| Name | Type | Description |
|------|------|-------------|
| `recording` | `boolean` | It records, or makes the file of what it has recorded. |
| `waiting` | `boolean` | It waits: for what records, for the microphone, which the browser may ask a person about, or for the file. The button is `busy` then. |
| `time` | `number` | How long it has been recording, in whole seconds. After that, how long the last recording is, until another one starts. |
| `error` | `Error \| undefined` | Why it could not record, until the next press: see [A failure](#a-failure). |
| `toggle` | `() => void` | Starts a recording, or ends the one that goes on. For half a second after the start it does nothing: such a press is the second one of a double press. |
| `stop` | `() => Promise<Blob \| undefined>` | Ends the recording that goes on, and gives it, once `onRecord` has it too. Where there is none, it gives nothing. |
| `cancel` | `() => void` | Drops the recording that goes on, but not one that has been stopped. |

- The button is one in every state, and what is on it changes: it keeps focus from one press to the next. A screen reader may say nothing of its new words, so a `Status` says that it records. The time stands in none: it would be read out every second, and the microphone would hear it.
- The microphone is on only while it records. As the component leaves the page, the recording that goes on is dropped. One that has been stopped comes to `onRecord` all the same, or it would be lost. By then its dialog may have been closed and what was entered thrown away, so where the form outlives the component, as one in a store does, `onRecord` looks first whether the field is still in the page.
- The component renders again once a second while it records.
- A recording has no address yet: [`useFileUrl`](#usefileurl) gives it one, for an [`AudioPlayer`](../components/AudioPlayer/README.md) to play it before it is sent. Where the player takes the place of the button, the application moves focus from the button first, such as to the group round both.
- While its form is `saving`, the button starts no recording, and can still end one: `busy={waiting || (saving && !recording)}`. A form that is sent while it records takes the recording along: `const note = await stop()`. The component has not rendered again by then: `recording` is still `true`, also as the form sends itself once more by `requestSubmit()`. Go by what `stop()` gives, and not by that.
- Out of view and still in the page, as in a step of a form, it records on: `stop()` ends that.
- It is for a page over https or on localhost: no other gets a microphone. One in an `<iframe>` needs `allow="microphone"` there.

### The file of a recording

The browser makes the file as it likes best, and the `type` of the recording names that: WebM in Chrome, MP4 in Safari, Ogg in Firefox. `createMediaRecorder` makes the `MediaRecorder` with settings of the application, such as fewer bits a second, which are enough for a voice. It opens the microphone by the function that it gets:

```ts
export async function createVoiceRecorder(openMicrophone: () => Promise<MediaStream>) {
  return new MediaRecorder(await openMicrophone(), {
    audioBitsPerSecond: 32_000
  })
}
```

With `mimeType: 'audio/webm;codecs=opus'` among them it is one format in every browser, in Safari since 18.4. But only Chrome writes the length into a WebM, since version 140. Without it a recording has no `duration` as it plays in Chrome, and one of Firefox has none in Firefox either, while an MP4 of Safari and an Ogg of Firefox have theirs everywhere. An application that takes WebM from all of them has a library write the file anew, with its length.

An encoder of the application's own goes there too: an `EventTarget` with `start()` and `stop()` that does as a `MediaRecorder`. Once stopped, or as the microphone goes, it fires `dataavailable` with the whole file in `data`, and where it fails, `error` with an `error`. Its code may come with the first press. Only `openMicrophone()` asks a person for the microphone and turns it on, so that comes last:

```ts
export async function createVoiceRecorder(openMicrophone: () => Promise<MediaStream>) {
  const { canEncode, createEncoder } = await import('./encoder')

  if (!canEncode()) {
    throw new DOMException('There is no encoder', 'NotSupportedError')
  }

  return createEncoder(await openMicrophone())
}
```

### A failure

`error` is what the browser has thrown, or `createMediaRecorder`, and its `name` tells what to say:

| Name | What has happened |
|------|-------------------|
| `NotAllowedError` | The person, or the settings of the browser or of the device, do not let the page use the microphone. |
| `NotFoundError` | There is no microphone. |
| `NotReadableError` | There is one, and it gives nothing, such as while another application has it. |
| `NotSupportedError` | The browser cannot record as it is asked to, such as in a format that it does not know. |
| any other | The page is not secure, or the recording has failed midway and is lost. |

A microphone that goes midway, such as one that is unplugged, ends the recording as `stop` does. In Safari nothing is left of it then, and that is a failure too.

The next press tries again. In a field of a form it is a [`FormRefusal`](../components/Form/README.md#refusal), with the `error` in `of`.

## useLongPress

Where a finger is held, a phone opens a preview or a menu of its own, or selects a word. `useLongPress` gives that finger to the application, such as to select a card:

```tsx
import { useRef } from 'react'
import { Checkbox } from '@b6x/react/components/Checkbox'
import { useCheckboxState, useLongPress } from '@b6x/react/hooks'

interface PlantCardProps {
  href: string
  name: string
}

export function PlantCard({ href, name }: PlantCardProps) {
  const cardRef = useRef<HTMLLIElement>(null)
  const [selectedProps, selected, setSelected] = useCheckboxState(false)

  // One that is selected leaves the finger to the phone
  useLongPress(cardRef, selected ? undefined : () => setSelected(true))

  return (
    <li ref={cardRef}>
      <a href={href}>{name}</a>
      <label>
        <Checkbox {...selectedProps}/>
        Selected
      </label>
    </li>
  )
}
```

| Argument | Type | Description |
|----------|------|-------------|
| `ref` | `RefObject<HTMLElement \| SVGElement \| null>` | The element, in this component or below it. It is in the page as long as there is a handler. |
| `onLongPress` | `(() => void) \| undefined` | Called while the finger is still there. With `undefined` the phone does what it would. |

- A tap is still a press on the link, and a finger that moves still scrolls the page. The one that was held presses nothing as it is let go of.
- How long it takes is up to the phone: half a second, or as its user has set on Android.
- A field in the card keeps the finger held on it, and so does a menu that is open over the card.
- A finger selects no words of the card, and a mouse still does.
- Neither a mouse nor a keyboard has a long press, and nobody is told that there is one: give another way to do the same, such as the checkbox here or an item of a menu.

## useFileDropGuard

A file that is let go of beside its field, or over one that is disabled, is opened by the browser: in a new tab, or in place of the page with all that was typed there. `useFileDropGuard` refuses it in the whole application, so its root component calls it, once:

```tsx
import { useFileDropGuard } from '@b6x/react/hooks'

export function App() {
  useFileDropGuard()

  return (
    <main>
      <h1>Garden</h1>
    </main>
  )
}
```

- It takes nothing and returns nothing.
- What takes files still does: a field, a [`FileDropZone`](../components/FileDropZone/README.md), an editor, and whatever prevents the default of its `dragover`, as all that takes a drop does. Elsewhere the cursor says that they are not taken.
- A text or a link is left alone, and so is a picture of a page that goes into a text.

## useSecondPressGuard

A press may take what it was aimed at from under the pointer: a dialog closes, a page opens, a row goes. The second press of a double one then falls on what has come there. `useSecondPressGuard` refuses it in the whole application, so its root component calls it, once:

```tsx
import { useSecondPressGuard } from '@b6x/react/hooks'

export function App() {
  useSecondPressGuard()

  return (
    <main>
      <h1>Garden</h1>
    </main>
  )
}
```

- It takes nothing and returns nothing.
- Where what was pressed still stands, every press counts, however quick: a box ticked and unticked, a word selected, two buttons side by side.
- A button that its own press makes anew is another one, so it takes no second press for half a second.
- Two buttons that take turns in one place, as the branches of a `?:` do, are one element for React, and so one for the guard. Give each a `key`.
- A row with its index for a `key` is such a place too: as it goes, the next one takes it over, with its button. Give it a `key` that is its own, as [`getFileKey`](../components/FileInput/README.md#several-files) does a chosen file.
- A press of the keyboard is never refused, nor is one that a script makes, as Testing Library does in a test.
