# Hooks

Most of what a hook does in React needs none here: a signal holds the state of a control, and a behavior of an element is a [custom event](../custom-events/README.md). The hooks that there are have one entry, `@b6x/nanoviews/hooks`.

| Hook | What it does |
|------|--------------|
| [`useAudioRecorder`](#useaudiorecorder) | Records the microphone, such as for a voice note. |
| [`useFileDropGuard`](#usefiledropguard) | Keeps the browser from opening a file that is let go of where nothing takes it. |
| [`useSecondPressGuard`](#usesecondpressguard) | Keeps the second press of a double one from what the first has brought under the pointer. |

## useAudioRecorder

Records the microphone, such as for a voice note. It has no button of its own: `toggle` goes to one of the application's, starts a recording and ends it. What has been recorded comes to `onRecord`:

```ts
import { when } from 'nanoviews/store'
import { component$, fragment, p, span, if_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Status } from '@b6x/nanoviews/components/Status'
import { VisuallyHidden } from '@b6x/nanoviews/components/VisuallyHidden'
import { useAudioRecorder } from '@b6x/nanoviews/hooks'

const MAX_DURATION = 300

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export interface VoiceRecorderProps {
  onRecord(recording: Blob): void
}

export const VoiceRecorder = component$(({ onRecord }: VoiceRecorderProps) => {
  const { $recording, $waiting, $time, $error, toggle } = useAudioRecorder({
    maxDuration: MAX_DURATION,
    onRecord
  })

  return (
    fragment(
      Button({
        busy: $waiting,
        onClick: toggle
      })(
        when($recording, 'Stop', 'Record')
      ),
      if_($recording)(
        () => span()(() => `${formatTime($time())} of ${formatTime(MAX_DURATION)}`)
      ),
      VisuallyHidden({
        as: Status
      })(
        when($recording, 'Recording')
      ),
      if_($error)(
        () => (
          p({
            role: 'alert'
          })(
            'The note could not be recorded'
          )
        )
      )
    )
  )
})
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `maxDuration` | `Signalish<number>` | `Infinity` | How long a recording may get, in seconds. It ends there by itself, and is a recording as any other. |
| `createMediaRecorder` | `(openMicrophone: () => Promise<MediaStream>) => MediaRecorderLike \| Promise<MediaRecorderLike>` | a `MediaRecorder` with the settings of the browser | What records the microphone: see [The file of a recording](#the-file-of-a-recording). |
| `onRecord` | `(recording: Blob) => void` | required | A recording is made. |

It returns an `AudioRecorderStore`, which a component of your own may take whole in a prop:

| Name | Type | Description |
|------|------|-------------|
| `$recording` | `Accessor<boolean>` | It records, or makes the file of what it has recorded. |
| `$waiting` | `Accessor<boolean>` | It waits: for what records, for the microphone, which the browser may ask a person about, or for the file. The button is `busy` then. |
| `$time` | `Accessor<number>` | How long it has been recording, in whole seconds. After that, how long the last recording is, until another one starts. |
| `$error` | `Accessor<Error \| undefined>` | Why it could not record, until the next press: see [A failure](#a-failure). |
| `toggle` | `() => void` | Starts a recording, or ends the one that goes on. For half a second after the start it does nothing: such a press is the second one of a double press. |
| `stop` | `() => Promise<Blob \| undefined>` | Ends the recording that goes on, and gives it, once `onRecord` has it too. Where there is none, it gives nothing. |
| `cancel` | `() => void` | Drops the recording that goes on, but not one that has been stopped. |

- The button is one in every state, and what is on it changes: it keeps focus from one press to the next. A screen reader may say nothing of its new words, so a `Status` says that it records. The time stands in none: it would be read out every second, and the microphone would hear it.
- The microphone is on only while it records. As the component leaves the page, the recording that goes on is dropped. One that has been stopped comes to `onRecord` all the same, or it would be lost. By then its dialog may have been closed and what was entered thrown away, so where the form outlives the component, as one in a store does, `onRecord` looks first whether the field is still in the page.
- A recording has no address yet: the signal [`fileUrl`](https://nano-kit.js.org/platform/web/#files) of `@nano_kit/platform-web` gives it one, for an [`AudioPlayer`](../components/AudioPlayer/README.md) to play it before it is sent. Where the player takes the place of the button, the application moves focus from the button first, such as to the group round both.
- While its form is `$saving`, the button starts no recording, and can still end one: `busy: () => $waiting() || ($saving() && !$recording())`. A form that is sent while it records takes the recording along: `const note = await stop()`.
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

`$error` holds what the browser has thrown, or `createMediaRecorder`, and its `name` tells what to say:

| Name | What has happened |
|------|-------------------|
| `NotAllowedError` | The person, or the settings of the browser or of the device, do not let the page use the microphone. |
| `NotFoundError` | There is no microphone. |
| `NotReadableError` | There is one, and it gives nothing, such as while another application has it. |
| `NotSupportedError` | The browser cannot record as it is asked to, such as in a format that it does not know. |
| any other | The page is not secure, or the recording has failed midway and is lost. |

A microphone that goes midway, such as one that is unplugged, ends the recording as `stop` does. In Safari nothing is left of it then, and that is a failure too.

The next press tries again. In a field of a form it is a [`FormRefusal`](../components/Form/README.md#refusal), with the error in `of`.

## useFileDropGuard

A file that is let go of beside its field, or over one that is disabled, is opened by the browser: in a new tab, or in place of the page with all that was typed there. `useFileDropGuard` refuses it in the whole application, so its root component calls it, once:

```ts
import { component$, h1, main } from 'nanoviews'
import { useFileDropGuard } from '@b6x/nanoviews/hooks'

export const App = component$(() => {
  useFileDropGuard()

  return (
    main()(
      h1()('Garden')
    )
  )
})
```

- It takes nothing and returns nothing.
- What takes files still does: a field, a [`FileDropZone`](../components/FileDropZone/README.md), an editor, and whatever prevents the default of its `dragover`, as all that takes a drop does. Elsewhere the cursor says that they are not taken.
- A text or a link is left alone, and so is a picture of a page that goes into a text.

## useSecondPressGuard

A press may take what it was aimed at from under the pointer: a dialog closes, a page opens, a row goes. The second press of a double one then falls on what has come there. `useSecondPressGuard` refuses it in the whole application, so its root component calls it, once:

```ts
import { component$, h1, main } from 'nanoviews'
import { useSecondPressGuard } from '@b6x/nanoviews/hooks'

export const App = component$(() => {
  useSecondPressGuard()

  return (
    main()(
      h1()('Garden')
    )
  )
})
```

- It takes nothing and returns nothing.
- Where what was pressed still stands, every press counts, however quick: a box ticked and unticked, a word selected, two buttons side by side.
- A button that its own press makes anew is another one, so it takes no second press for half a second.
- A row of a list goes by its index unless told otherwise: as its item goes, the next one takes it over, with its button, which is the same one for the guard. Name what a row goes by, as in `for_($plants, plant => plant)`.
- A press of the keyboard is never refused, nor is one that a script makes, as Testing Library does in a test.
