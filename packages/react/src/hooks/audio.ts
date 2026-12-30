import {
  useEffect,
  useState
} from 'react'
import {
  type AudioRecorder,
  type AudioRecorderOptions,
  type AudioRecorderState,
  type MediaRecorderLike,
  IDLE_RECORDER,
  createAudioRecorder
} from '@b6x/common'
import { useLatestCallback } from '../shared/hooks.ts'

export type {
  AudioRecorderOptions,
  MediaRecorderLike
}

/**
 * What `useAudioRecorder` returns, for a component that takes it from its owner.
 */
export interface AudioRecorderStore extends AudioRecorderState, AudioRecorder {}

/**
 * Record the microphone, such as for a voice note. Its button is one of the application's, with `toggle` in its
 * `onClick`. The microphone is on only while it records, and as the component leaves the page, the recording that
 * goes on is dropped.
 * @param options - How to record, and who gets the recording. The latest ones count, as in any handler.
 * @returns What the recording does, what starts it and ends it, and what drops it.
 */
export function useAudioRecorder(options: AudioRecorderOptions): AudioRecorderStore {
  const [state, setState] = useState(IDLE_RECORDER)
  const getOptions = useLatestCallback(() => options)
  const [recorder] = useState(() => createAudioRecorder(getOptions, setState))

  useEffect(() => recorder.cancel, [recorder])

  return {
    ...state,
    ...recorder
  }
}
