const SECOND = 1000
// For how long after a recording has begun a press is the second one of a double press, in ms
const DOUBLE_TIME = 500

/**
 * What a recorder tells of its recording.
 */
export interface AudioRecorderState {
  /**
   * It records, or makes the file of what it has recorded.
   */
  recording: boolean
  /**
   * It waits: for what records, for the microphone, which the browser may ask a person about, or for the file.
   */
  waiting: boolean
  /**
   * How long it has been recording, in whole seconds, and after that how long the last recording is.
   */
  time: number
  /**
   * Why it could not record. The next press forgets it.
   */
  error: Error | undefined
}

/**
 * What is needed of a `MediaRecorder`. Anything else that has it records as well.
 */
export type MediaRecorderLike = Pick<MediaRecorder, 'addEventListener' | 'start' | 'stop'>

/**
 * How to record, and who gets the recording.
 */
export interface AudioRecorderOptions {
  /**
   * How long a recording may get, in seconds: there it ends by itself. Left out, it has no end of its own.
   */
  maxDuration?: number
  /**
   * What records the microphone, or a promise of it. It opens the microphone by the function that it gets, once it is
   * ready for it: a person is asked then, and it is on. Left out, it is a `MediaRecorder` with the settings of the
   * browser.
   */
  createMediaRecorder?(openMicrophone: () => Promise<MediaStream>): MediaRecorderLike | Promise<MediaRecorderLike>
  /**
   * A recording is made.
   */
  onRecord(recording: Blob): void
}

/**
 * What a recorder does.
 */
export interface AudioRecorder {
  /**
   * Start a recording, or end the one that goes on, for the one button that does both. The second press of a double
   * one ends nothing, nor does a press while it waits.
   */
  toggle(): void
  /**
   * End the recording that goes on.
   * @returns The recording, once `onRecord` has it too, or nothing where there is none.
   */
  stop(): Promise<Blob | undefined>
  /**
   * Drop the recording that goes on. One that has been stopped is not dropped.
   */
  cancel(): void
}

/**
 * The state of a recorder that has recorded nothing yet, as on a server.
 */
export const IDLE_RECORDER: AudioRecorderState = {
  recording: false,
  waiting: false,
  time: 0,
  error: undefined
}

function closeMicrophone(stream: MediaStream) {
  for (const track of stream.getTracks()) {
    track.stop()
  }
}

/**
 * Make a recorder of the microphone, which is on only while it records.
 * @param getOptions - Asked as a recording starts, and for `onRecord` once it is made.
 * @param onChange - Called with the state as it changes.
 * @returns The recorder.
 */
/* @__NO_SIDE_EFFECTS__ */
export function createAudioRecorder(
  getOptions: () => AudioRecorderOptions,
  onChange: (state: AudioRecorderState) => void
): AudioRecorder {
  // The recording that goes on, and what ends it, to keep it or to drop it, until it is stopped
  let result: Promise<Blob | undefined> | undefined
  let end: ((isKept: boolean) => void) | undefined
  let startTime: number
  const record = async () => {
    const {
      maxDuration = Infinity,
      createMediaRecorder = async openMicrophone => new MediaRecorder(await openMicrophone())
    } = getOptions()
    const controller = new AbortController()
    let microphone: Promise<MediaStream> | undefined
    let recording: Blob | undefined
    let error: Error | undefined
    let time = 0
    let timer: ReturnType<typeof setInterval> | undefined
    const update = (state: Partial<AudioRecorderState>) => onChange({
      ...IDLE_RECORDER,
      time,
      ...state
    })
    const openMicrophone = async () => {
      // What records may be ready for it only after the start has been dropped
      controller.signal.throwIfAborted()

      microphone ??= navigator.mediaDevices.getUserMedia({
        audio: true
      })

      return microphone
    }
    // In a promise even where it is made at once, or fails at once
    const makeMediaRecorder = async () => createMediaRecorder(openMicrophone)

    startTime = Infinity
    update({
      waiting: true
    })

    try {
      const recorder = await Promise.race([
        makeMediaRecorder(),
        new Promise<undefined>((resolve) => {
          end = () => resolve(undefined)
        })
      ])

      recording = recorder && await new Promise<Blob | undefined>((resolve, reject) => {
        recorder.addEventListener('dataavailable', ({ data }) => {
          if (data.size) {
            resolve(data)
          } else {
            // Safari loses what it has recorded as the microphone goes, such as one that is unplugged
            reject(new Error('Nothing is recorded'))
          }
        })
        recorder.addEventListener('error', event => reject(event.error as Error))
        recorder.start()
        startTime = performance.now()

        end = (isKept) => {
          end = undefined
          clearInterval(timer)

          if (isKept) {
            update({
              recording: true,
              waiting: true
            })
          } else {
            resolve(undefined)
          }

          recorder.stop()
          void microphone?.then(closeMicrophone)
        }

        const count = () => {
          // By the clock, as the timer of a page that nobody sees is late
          time = Math.round((performance.now() - startTime) / SECOND)
          update({
            recording: true
          })

          if (time >= maxDuration) {
            end!(true)
          }
        }

        count()
        timer = setInterval(count, SECOND)
      })
    } catch (reason) {
      error = reason as Error
    }

    clearInterval(timer)
    // One that comes only after it has been dropped is closed too
    microphone?.then(closeMicrophone, () => { /* It is in `error` */ })
    controller.abort()
    result = undefined
    end = undefined
    update({
      error
    })

    if (recording) {
      getOptions().onRecord(recording)
    }

    return recording
  }

  return {
    toggle() {
      if (!result) {
        result = record()
      } else if (performance.now() - startTime > DOUBLE_TIME) {
        end?.(true)
      }
    },
    async stop() {
      end?.(true)

      return result
    },
    cancel() {
      end?.(false)
    }
  }
}
