import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen,
  waitFor
} from '@nanoviews/testing-library'
import {
  signal,
  when
} from 'nanoviews/store'
import {
  button,
  component$,
  fragment,
  output
} from 'nanoviews'
import { Button } from '../components/Button/index.ts'
import {
  createFakeRecorder,
  createMicrophone
} from '../shared/microphone.mock.ts'
import {
  type AudioRecorderOptions,
  useAudioRecorder
} from './index.ts'

const RECORDING = new Blob(['A note'], {
  type: 'audio/webm'
})
let microphone: MediaStream

interface NoteProps extends Partial<AudioRecorderOptions> {
  onStop?(recording: Blob | undefined): void
}

const Note = component$(({ onStop, ...options }: NoteProps) => {
  const {
    $recording,
    $waiting,
    $time,
    $error,
    toggle,
    stop,
    cancel
  } = useAudioRecorder({
    async createMediaRecorder(openMicrophone) {
      await openMicrophone()

      return createFakeRecorder(RECORDING)
    },
    onRecord: () => undefined,
    ...options
  })

  return (
    fragment(
      Button({
        busy: $waiting,
        onClick: toggle
      })(
        when($recording, 'Stop', 'Record')
      ),
      output()(
        () => $error()?.name ?? `${$recording() ? 'Recording' : 'Silent'}, ${$time()} s`
      ),
      button({
        async onClick() {
          const blob = await stop()

          onStop?.(blob)
        }
      })(
        'Send'
      ),
      button({
        onClick: cancel
      })(
        'Drop'
      )
    )
  )
})

function getButton(name: string) {
  return screen.getByRole('button', {
    name
  })
}

async function waitForState(state: string) {
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(state))
}

async function record() {
  await userEvent.click(getButton('Record'))
  await waitForState('Recording')
}

function isMicrophoneOn() {
  return microphone.getTracks().some(track => track.readyState === 'live')
}

describe('nanoviews', () => {
  describe('hooks', () => {
    describe('audio', () => {
      describe('useAudioRecorder', () => {
        beforeEach(() => {
          vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockImplementation(() => {
            microphone = createMicrophone()

            return Promise.resolve(microphone)
          })
        })

        afterEach(() => {
          vi.restoreAllMocks()
        })

        it('should record from a press to the next one, on one button', async () => {
          const onRecord = vi.fn()

          render(() => Note({
            onRecord
          }))

          const recordButton = getButton('Record')

          await record()

          expect(recordButton).toHaveTextContent('Stop')
          expect(recordButton).toHaveFocus()

          await waitForState('Recording, 1 s')
          await userEvent.click(recordButton)

          expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING)
          expect(screen.getByRole('status')).toHaveTextContent('Silent, 1 s')
          expect(isMicrophoneOn()).toBe(false)
        })

        it('should tell that it waits', async () => {
          const { promise, resolve } = Promise.withResolvers<MediaStream>()

          vi.mocked(navigator.mediaDevices.getUserMedia).mockReturnValueOnce(promise)
          render(() => Note({}))

          expect(getButton('Record')).not.toHaveAttribute('aria-disabled')

          await userEvent.click(getButton('Record'))
          await waitFor(() => expect(getButton('Record')).toHaveAttribute('aria-disabled', 'true'))
          resolve(createMicrophone())
          await waitForState('Recording')

          expect(getButton('Stop')).not.toHaveAttribute('aria-disabled')
        })

        it('should tell why it could not record, until the next press', async () => {
          vi.mocked(navigator.mediaDevices.getUserMedia).mockRejectedValueOnce(new DOMException('Permission denied', 'NotAllowedError'))
          render(() => Note({}))
          await userEvent.click(getButton('Record'))
          await waitForState('NotAllowedError')
          await record()
        })

        it('should give the recording to its owner, who ends it', async () => {
          const onRecord = vi.fn()
          const onStop = vi.fn()

          render(() => Note({
            onRecord,
            onStop
          }))
          await record()
          await userEvent.click(getButton('Send'))

          expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING)
          expect(onStop).toHaveBeenCalledExactlyOnceWith(RECORDING)
        })

        it('should drop the recording at a word of its owner', async () => {
          const onRecord = vi.fn()

          render(() => Note({
            onRecord
          }))
          await record()
          await userEvent.click(getButton('Drop'))
          await waitForState('Silent')

          expect(onRecord).not.toHaveBeenCalled()
          expect(isMicrophoneOn()).toBe(false)
        })

        it('should end by itself where it may not get longer, as is said by then', async () => {
          const $maxDuration = signal<number | undefined>()
          const onRecord = vi.fn()

          render(() => Note({
            maxDuration: $maxDuration,
            onRecord
          }))
          $maxDuration(1)
          await record()
          await waitFor(() => expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING), {
            timeout: 3000
          })
        })

        it('should drop the recording as the component leaves the page', async () => {
          const onRecord = vi.fn()
          const { unmount } = render(() => Note({
            onRecord
          }))

          await record()
          unmount()
          await waitFor(() => expect(isMicrophoneOn()).toBe(false))

          expect(onRecord).not.toHaveBeenCalled()
        })

        it('should hand over what was stopped before the component left', async () => {
          const target = new EventTarget()
          const media = Object.assign(target, {
            start: () => undefined,
            stop: () => undefined
          })
          const onRecord = vi.fn()
          const { unmount } = render(() => Note({
            createMediaRecorder: () => media,
            onRecord
          }))

          await record()
          await userEvent.click(getButton('Send'))
          unmount()
          target.dispatchEvent(new BlobEvent('dataavailable', {
            data: RECORDING
          }))
          await waitFor(() => expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING))
        })

        it('should be used by none but one who gets the recording', () => {
          type Options = Parameters<typeof useAudioRecorder>[0]

          expectTypeOf<{ onRecord(recording: Blob): void }>().toExtend<Options>()
          expectTypeOf<object>().not.toExtend<Options>()
        })
      })
    })
  })
})
