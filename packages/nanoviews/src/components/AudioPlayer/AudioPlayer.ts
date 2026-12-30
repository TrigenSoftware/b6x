import {
  type Accessor,
  type WritableSignal,
  DependencyNotFound,
  computed,
  inject,
  provide,
  signal
} from 'nanoviews/store'
import {
  type Attributes,
  audio,
  component$,
  context$,
  div,
  effect$,
  useId
} from 'nanoviews'
import {
  type AudioState,
  UNKNOWN_AUDIO,
  getAudioButtonId,
  getAudioPositionId,
  getPositionValue,
  pressAudioButton,
  pressPositionKey,
  seekAudio,
  watchAudio
} from '@b6x/common/components/AudioPlayer'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import {
  type RangeInputProps,
  RangeInput
} from '../RangeInput/index.ts'

/**
 * What a player tells of its recording, a signal for each thing.
 */
export interface AudioSignals {
  /**
   * It plays, or will as soon as enough of it has come.
   */
  $playing: Accessor<boolean>
  /**
   * It could not be loaded. A press of the button loads it again.
   */
  $failed: Accessor<boolean>
  /**
   * The place it is at, in seconds.
   */
  $time: Accessor<number>
  /**
   * How long it is, in seconds, once that is known.
   */
  $duration: Accessor<number | undefined>
}

/**
 * What ties an `AudioPlayer` to its owner, who keeps the state of the recording.
 */
export interface AudioPlayerStore extends AudioSignals {
  $state: WritableSignal<AudioState>
}

/**
 * What a recording does, for the words and the look of its controls, and the `player` for its `AudioPlayer`.
 * Called in the component that renders that.
 * @returns The `player`, and the state of the recording, a signal for each thing.
 */
export function useAudioPlayer() {
  const $state = signal(UNKNOWN_AUDIO)
  const signals: AudioSignals = {
    $playing: computed(() => $state().playing),
    $failed: computed(() => $state().failed),
    $time: computed(() => $state().time),
    $duration: computed(() => $state().duration)
  }
  const player: AudioPlayerStore = {
    $state,
    ...signals
  }

  return {
    player,
    ...signals
  }
}

interface AudioPlayerState {
  id: string
  player: AudioPlayerStore
  onPress(): void
  onSeek(value: number): void
}

function AudioPlayer$(): AudioPlayerState {
  throw new DependencyNotFound('AudioPlayer$')
}

/**
 * What the recording of an `AudioPlayer` does, for a part of the application's own that stands in it.
 * @returns The state of the recording, a signal for each thing.
 */
export function useAudioPlayerContext(): AudioSignals {
  return inject(AudioPlayer$).player
}

export interface AudioPlayerProps extends Omit<Attributes<'audio'>, 'id' | 'controls'> {
  /**
   * That of `useAudioPlayer`, which tells its owner what the recording does.
   */
  player: AudioPlayerStore
  /**
   * What the ids of its parts derive from. Left out, it is made.
   */
  id?: string
}

/**
 * A recording to listen to, with the application's own controls: an `AudioPlayerButton` and an
 * `AudioPlayerPosition` among its children. The `<audio>` is beside them, and nobody sees it. The class,
 * `style` and `hidden` go to the whole, and everything else, `ref` too, to the `<audio>`.
 */
export const AudioPlayer = /* @__PURE__ */ component$(({
  class: className,
  ref,
  style,
  hidden,
  player,
  id,
  ...props
}: AudioPlayerProps, children) => {
  const { $state } = player
  let element: HTMLAudioElement
  const playerId = useId(id)

  effect$(() => watchAudio(element, $state))

  return (
    context$(
      provide(AudioPlayer$, {
        id: playerId,
        player,
        onPress() {
          void pressAudioButton(element)
        },
        onSeek(value) {
          $state(seekAudio(element, value))
        }
      })
    )(
      div({
        class: className,
        style,
        hidden
      })(
        audio({
          ...props,
          ref: [
            (target) => {
              if (target) {
                element = target
              }
            },
            ref
          ],
          id: playerId
        }),
        ...children
      )
    )
  )
})

export interface AudioPlayerButtonProps extends Omit<ButtonProps, 'as' | 'id'> {}

/**
 * The button of an `AudioPlayer`, a `Button`: it plays the recording and pauses it, and loads it again after
 * a failure. The application says which of them it is now.
 */
export const AudioPlayerButton = /* @__PURE__ */ component$(({ onClick, ...props }: AudioPlayerButtonProps, children) => {
  const {
    id,
    onPress
  } = inject(AudioPlayer$)

  return (
    Button({
      ...props,
      id: getAudioButtonId(id),
      onClick(event) {
        onClick?.(event)

        if (!event.defaultPrevented) {
          onPress()
        }
      }
    })(
      ...children
    )
  )
})

export interface AudioPlayerPositionProps extends Omit<RangeInputProps, 'id' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'> {
  /**
   * How many seconds an arrow goes by.
   */
  step?: number
}

/**
 * The place that an `AudioPlayer` is at, a `RangeInput` as long as the recording: a person moves it to go to
 * another. Its value is in milliseconds, so give it the time in words by `aria-valuetext`, and a name.
 */
export const AudioPlayerPosition = /* @__PURE__ */ component$(({
  step = 5,
  onInput,
  onKeyDown,
  ...props
}: AudioPlayerPositionProps) => {
  const {
    id,
    player: {
      $time,
      $duration
    },
    onSeek
  } = inject(AudioPlayer$)

  return (
    RangeInput({
      ...props,
      id: getAudioPositionId(id),
      max: () => getPositionValue($duration()),
      value: () => String(getPositionValue($time())),
      onInput(event) {
        onInput?.(event)
        onSeek(event.target.valueAsNumber)
      },
      onKeyDown(event) {
        onKeyDown?.(event)
        pressPositionKey(event, step)
      }
    })
  )
})
