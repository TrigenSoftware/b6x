# AudioPlayer

A recording to listen to, such as a voice note, with the application's own controls in place of those of the browser: an `AudioPlayerButton` plays it and pauses it, and an `AudioPlayerPosition` goes to another place of it. `useAudioPlayer` tells what the recording does, for the words and the look of them.

## Usage

`useAudioPlayer` returns what the recording does, and a `player` that goes to its `AudioPlayer`. The `AudioPlayer` is a `<div>` round the controls, with the `<audio>` in it, which nobody sees:

```ts
import { component$, fragment, p, span, if_ } from 'nanoviews'
import { AudioPlayer, AudioPlayerButton, AudioPlayerPosition, useAudioPlayer } from '@b6x/nanoviews/components/AudioPlayer'
import styles from './VoiceNote.module.css'

function formatTime(seconds = 0) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

export interface VoiceNoteProps {
  src: string
}

export const VoiceNote = component$(({ src }: VoiceNoteProps) => {
  const { player, $playing, $failed, $time, $duration } = useAudioPlayer()

  return (
    AudioPlayer({
      class: styles.note,
      player,
      src
    })(
      AudioPlayerButton()(() => {
        if ($failed()) {
          return 'Try again'
        }

        return $playing() ? 'Pause' : 'Play'
      }),
      if_($failed)(
        () => (
          p({
            role: 'alert'
          })(
            'The note could not be loaded'
          )
        ),
        () => fragment(
          AudioPlayerPosition({
            class: styles.position,
            'aria-label': 'Position',
            'aria-valuetext': () => `${formatTime($time())} of ${formatTime($duration())}`
          }),
          span({
            'aria-hidden': true
          })(
            () => `${formatTime($time())} / ${formatTime($duration())}`
          )
        )
      )
    )
  )
})
```

The button is one in every state, and what is on it changes: it keeps focus from one press to the next. While a recording plays, its button says what a press does, "Pause", or has `aria-pressed` and always says "Play", but never both.

## State

`useAudioPlayer()` returns:

| Name | Type | Description |
|------|------|-------------|
| `player` | `AudioPlayerStore` | It goes to the `player` of the `AudioPlayer`. Each has one of its own. |
| `$playing` | `Accessor<boolean>` | It plays, or will as soon as enough of it has come. |
| `$failed` | `Accessor<boolean>` | It could not be loaded. A press of the button loads it again. |
| `$time` | `Accessor<number>` | The place it is at, in seconds. |
| `$duration` | `Accessor<number \| undefined>` | How long it is, in seconds, once that is known. |

Once the `AudioPlayer` leaves the page, they are as they were at first.

### A part of your own

A part of your own that stands in the `AudioPlayer`, such as a button of your kit that draws its icon, takes the same from `useAudioPlayerContext()`, all but the `player`. Its owner has only the words to give it:

```ts
import { when } from 'nanoviews/store'
import { path, svg } from 'nanoviews/svg'
import { component$ } from 'nanoviews'
import { type AudioPlayerButtonProps, AudioPlayerButton, useAudioPlayerContext } from '@b6x/nanoviews/components/AudioPlayer'

export const PlayButton = component$((props: AudioPlayerButtonProps) => {
  const { $playing } = useAudioPlayerContext()

  return (
    AudioPlayerButton(props)(
      svg({
        width: 16,
        height: 16,
        fill: 'currentColor',
        'aria-hidden': true
      })(
        path({
          d: when($playing, 'M3 2h4v12H3zM9 2h4v12H9z', 'M3 2l11 6-11 6z')
        })
      )
    )
  )
})
```

## Props

### AudioPlayer

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `player` | `AudioPlayerStore` | required | That of `useAudioPlayer`, which knows by it what the recording does. |
| `id` | `string` | made by itself | That of the `<audio>`, and what the ids of its parts derive from. |

`class`, `style` and `hidden` go to the whole. All other props are those of the native `<audio>` and go to it, `ref` too, such as `src`, `preload` and `onEnded`. It takes no `controls`, which would bring those of the browser beside the application's.

### AudioPlayerButton

It has no props of its own. It takes those of a [`Button`](../Button/README.md), `busy` among them, but for `as` and `id`.

### AudioPlayerPosition

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `step` | `number` | `5` | How many seconds an arrow goes by. |

All other props are those of a [`RangeInput`](../RangeInput/README.md), `busy` among them, but for `id`, `min`, `max`, `value` and `defaultValue`, as the recording has them. Its value is in milliseconds, so give it the time in words, by `aria-valuetext`, and a name, by `aria-label`.

## Keyboard

| Key | What it does |
|-----|--------------|
| Space, Enter | On the button: plays the recording and pauses it. |
| ← → | On the position: back and on by `step`, five seconds. Where the text runs from right to left, on and back. |
| ↓ ↑ | On the position: back and on by `step`. |
| Home, End | On the position: the start and the end. |

## A failure

As a recording fails, `$failed` becomes `true`, and focus goes from the position to the button, so the application may take the position away and say in its place what has happened. The next press of the button loads the recording again, at the place it was at. It does not play until it is pressed once more.

## Styles

It brings no styles but those of the button and the range. The application lays them in a row:

```css
.note {
  display: flex;
  gap: 12px;
  align-items: center;
  font-variant-numeric: tabular-nums;
}

/* It takes what the others leave, and on a phone less than the browser would give it */
.position {
  flex: auto;
  min-inline-size: 0;
}
```

A class that sets `display`, as this one does, wins over `hidden`, as on any element: `.note[hidden] { display: none; }` hides it.

| Selector | What it finds |
|----------|---------------|
| `[aria-disabled=true]` | The button or the position while it is `busy`. |

The browser paints the part that has been played in `accent-color`. [`RangeInput`](../RangeInput/README.md#styles) shows how to draw it from nothing.

## Notes

- At its end the recording stays there, and the next press of the button plays it from the start. One that goes back at once sets `currentTime` to 0 in `onEnded`.
- It goes on while nobody sees its controls, as it is `hidden` or in a [`TabPanel`](../Tabs/README.md) that is not selected: `pause()` of the `<audio>` in `ref` stops it. One that leaves the page stops by itself.
- As it plays, the recording follows a drag of its position a few times a second, and comes to where the drag ends.
- Each player plays by itself. One that is to stop the others pauses them in its `onPlay`.
- What has no end, such as a live stream, has no `$duration`, and its position goes nowhere. It is the same with a file that does not say how long it is: see [The file of a recording](../../hooks/README.md#the-file-of-a-recording).
- A note that is recorded in the page itself comes from [`useAudioRecorder`](../../hooks/README.md#useaudiorecorder).
