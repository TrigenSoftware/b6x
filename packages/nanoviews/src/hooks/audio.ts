import {
  type Accessor,
  type Signalish,
  $get,
  computed,
  signal
} from 'nanoviews/store'
import { effect$ } from 'nanoviews'
import {
  type AudioRecorder,
  type AudioRecorderOptions as PlainOptions,
  type MediaRecorderLike,
  IDLE_RECORDER,
  createAudioRecorder
} from '@b6x/common'

export type { MediaRecorderLike }

/**
 * How to record, and who gets the recording.
 */
export interface AudioRecorderOptions extends Omit<PlainOptions, 'maxDuration'> {
  /**
   * How long a recording may get, in seconds: there it ends by itself. Left out, it has no end of its own.
   */
  maxDuration?: Signalish<number | undefined>
}

/**
 * What `useAudioRecorder` returns, for a component that takes it from its owner.
 */
export interface AudioRecorderStore extends AudioRecorder {
  /**
   * It records, or makes the file of what it has recorded.
   */
  $recording: Accessor<boolean>
  /**
   * It waits: for what records, for the microphone, which the browser may ask a person about, or for the file.
   */
  $waiting: Accessor<boolean>
  /**
   * How long it has been recording, in whole seconds, and after that how long the last recording is.
   */
  $time: Accessor<number>
  /**
   * Why it could not record. The next press forgets it.
   */
  $error: Accessor<Error | undefined>
}

/**
 * Record the microphone, such as for a voice note. Its button is one of the application's, with `toggle` in its
 * `onClick`. The microphone is on only while it records, and as the component leaves the page, the recording that
 * goes on is dropped.
 * @param options - How to record, and who gets the recording.
 * @returns What the recording does, a signal for each thing, what starts it and ends it, and what drops it.
 */
export function useAudioRecorder({
  maxDuration,
  ...options
}: AudioRecorderOptions): AudioRecorderStore {
  const $state = signal(IDLE_RECORDER)
  const recorder = createAudioRecorder(() => ({
    ...options,
    maxDuration: $get(maxDuration)
  }), $state)

  effect$(() => recorder.cancel)

  return {
    ...recorder,
    $recording: computed(() => $state().recording),
    $waiting: computed(() => $state().waiting),
    $time: computed(() => $state().time),
    $error: computed(() => $state().error)
  }
}
