import {
  type ComponentPropsWithRef,
  createContext,
  use,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react'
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
import { useId } from '../../hooks/index.ts'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import {
  type RangeInputProps,
  RangeInput
} from '../RangeInput/index.ts'

export type { AudioState }

/**
 * What ties an `AudioPlayer` to its owner, who keeps the state of the recording.
 */
export type AudioPlayerStore = [state: AudioState, setState: (state: AudioState) => void]

/**
 * What a recording does, for the words and the look of its controls, and the `player` for its `AudioPlayer`.
 * Called in the component that renders that.
 * @returns The `player`, and the state of the recording.
 */
export function useAudioPlayer() {
  // `AudioPlayer` sets it as the recording goes on, and so its owner renders again
  const player: AudioPlayerStore = useState(UNKNOWN_AUDIO)

  return {
    player,
    ...player[0]
  }
}

interface AudioPlayerState {
  id: string
  state: AudioState
  onPress(): void
  onSeek(value: number): void
}

const AudioPlayerContext = /* @__PURE__ */ createContext<AudioPlayerState | null>(null)

export interface AudioPlayerProps extends Omit<ComponentPropsWithRef<'audio'>, 'controls'> {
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
 * `AudioPlayerPosition` among its children. It renders the `<audio>`, which nobody sees, and nothing round
 * them.
 */
export function AudioPlayer({
  ref,
  player: [state, setState],
  id,
  children,
  ...props
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const playerId = useId(id)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => audioRef.current!, [])

  useEffect(() => watchAudio(audioRef.current!, setState), [setState])

  return (
    <AudioPlayerContext
      value={{
        id: playerId,
        state,
        onPress() {
          void pressAudioButton(audioRef.current!)
        },
        onSeek(value) {
          setState(seekAudio(audioRef.current!, value))
        }
      }}
    >
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- what is said in it is for the application to write */}
      <audio
        {...props}
        ref={audioRef}
        id={playerId}
      />
      {children}
    </AudioPlayerContext>
  )
}

export interface AudioPlayerButtonProps extends Omit<ButtonProps, 'as' | 'id'> {}

/**
 * The button of an `AudioPlayer`, a `Button`: it plays the recording and pauses it, and loads it again after
 * a failure. The application says which of them it is now.
 */
export function AudioPlayerButton({
  onClick,
  children,
  ...props
}: AudioPlayerButtonProps) {
  const {
    id,
    onPress
  } = use(AudioPlayerContext)!

  return (
    <Button
      {...props}
      id={getAudioButtonId(id)}
      onClick={(event) => {
        onClick?.(event)

        if (!event.defaultPrevented) {
          onPress()
        }
      }}
    >
      {children}
    </Button>
  )
}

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
export function AudioPlayerPosition({
  step = 5,
  onChange,
  onKeyDown,
  ...props
}: AudioPlayerPositionProps) {
  const {
    id,
    state: {
      time,
      duration
    },
    onSeek
  } = use(AudioPlayerContext)!

  return (
    <RangeInput
      {...props}
      id={getAudioPositionId(id)}
      max={getPositionValue(duration)}
      value={getPositionValue(time)}
      onChange={(event) => {
        onChange?.(event)
        onSeek(event.currentTarget.valueAsNumber)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        pressPositionKey(event, step)
      }}
    />
  )
}
