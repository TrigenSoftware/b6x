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
import { createMicrophone } from '@b6x/test/microphone'
import {
  append,
  get
} from '@b6x/test/page'
import {
  type AudioRecorderOptions,
  type AudioRecorderState,
  type MediaRecorderLike,
  IDLE_RECORDER,
  createAudioRecorder
} from './audio.ts'

const RECORDING = new Blob(['A note'], {
  type: 'audio/webm'
})
// The last one that is given
let microphone: MediaStream

// Records nothing, and gives what it is told to
function createFakeRecorder() {
  const target = new EventTarget()

  return Object.assign(target, {
    start: vi.fn(),
    stop: vi.fn(),
    give(data: Blob) {
      target.dispatchEvent(new BlobEvent('dataavailable', {
        data
      }))
    },
    fail(error: Error) {
      target.dispatchEvent(new ErrorEvent('error', {
        error
      }))
    }
  })
}

function setup(options?: Partial<AudioRecorderOptions>) {
  const onChange = vi.fn<(state: AudioRecorderState) => void>()
  const onRecord = vi.fn<(recording: Blob) => void>()
  const media = createFakeRecorder()
  const recorder = createAudioRecorder(() => ({
    async createMediaRecorder(openMicrophone) {
      await openMicrophone()

      return media
    },
    onRecord,
    ...options
  }), onChange)

  return {
    ...recorder,
    media,
    onRecord,
    getState: () => onChange.mock.lastCall?.[0]
  }
}

// All that waits for nothing but a promise goes on
async function settle() {
  await vi.advanceTimersByTimeAsync(0)
}

function isOn(microphone: MediaStream) {
  return microphone.getTracks().some(track => track.readyState === 'live')
}

function mockMicrophone() {
  return vi.spyOn(navigator.mediaDevices, 'getUserMedia')
}

describe('common', () => {
  describe('audio', () => {
    describe('createAudioRecorder', () => {
      beforeEach(() => {
        vi.useFakeTimers()
        mockMicrophone().mockImplementation(() => {
          microphone = createMicrophone()

          return Promise.resolve(microphone)
        })
      })

      afterEach(() => {
        vi.useRealTimers()
        vi.restoreAllMocks()
        document.body.replaceChildren()
      })

      describe('toggle', () => {
        it('should wait for the microphone, and then record', async () => {
          const {
            media,
            getState,
            toggle
          } = setup()

          toggle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            waiting: true
          })
          expect(media.start).not.toHaveBeenCalled()

          await settle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            recording: true
          })
          expect(media.start).toHaveBeenCalledOnce()
        })

        it('should end the recording at the next press, and hand it over once its file is there', async () => {
          const {
            media,
            getState,
            onRecord,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(2500)
          toggle()

          expect(media.stop).toHaveBeenCalledOnce()

          await vi.advanceTimersByTimeAsync(3000)

          expect(isOn(microphone)).toBe(false)
          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            recording: true,
            waiting: true,
            time: 2
          })
          expect(onRecord).not.toHaveBeenCalled()

          media.give(RECORDING)
          await settle()

          expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING)
          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            time: 2
          })
        })

        it('should be ready for another recording as it hands one over', async () => {
          let state: AudioRecorderState | undefined
          const {
            media,
            getState,
            toggle,
            stop
          } = setup({
            onRecord() {
              state = getState()
            }
          })

          toggle()
          await settle()
          void stop()
          media.give(RECORDING)
          await settle()

          expect(state).toEqual(IDLE_RECORDER)

          toggle()
          await settle()

          expect(media.start).toHaveBeenCalledTimes(2)
        })

        it('should not end the recording at the second press of a double one', async () => {
          const {
            media,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(400)
          toggle()

          expect(media.stop).not.toHaveBeenCalled()

          await vi.advanceTimersByTimeAsync(200)
          toggle()

          expect(media.stop).toHaveBeenCalledOnce()
        })

        it('should drop nothing while it waits, however long ago the recording before was', async () => {
          const { promise, resolve } = Promise.withResolvers<MediaStream>()
          const {
            media,
            getState,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(2000)
          toggle()
          // For its file now
          toggle()

          expect(media.stop).toHaveBeenCalledOnce()

          media.give(RECORDING)
          await settle()
          mockMicrophone().mockReturnValueOnce(promise)
          toggle()
          await vi.advanceTimersByTimeAsync(2000)
          // For the microphone
          toggle()
          await settle()

          expect(getState()?.waiting).toBe(true)

          resolve(createMicrophone())
          await settle()

          expect(getState()?.recording).toBe(true)
        })

        it('should count the seconds, and catch up where the browser counts them late', async () => {
          const {
            getState,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(999)

          expect(getState()?.time).toBe(0)

          await vi.advanceTimersByTimeAsync(1)

          expect(getState()?.time).toBe(1)

          const { now } = performance

          vi.spyOn(performance, 'now').mockImplementation(() => now.call(performance) + 58_000)
          await vi.advanceTimersByTimeAsync(1000)

          expect(getState()?.time).toBe(60)
        })

        it('should count on from nothing in the next recording', async () => {
          const {
            media,
            getState,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(3000)
          toggle()
          media.give(RECORDING)
          await settle()

          expect(getState()?.time).toBe(3)

          toggle()

          expect(getState()?.time).toBe(0)
        })

        it('should hand the recording over as its owner says by then', async () => {
          const media = createFakeRecorder()
          const onFirstRecord = vi.fn()
          const onRecord = vi.fn()
          const options: AudioRecorderOptions = {
            createMediaRecorder: () => media,
            onRecord: onFirstRecord
          }
          const { toggle, stop } = createAudioRecorder(() => options, vi.fn())

          toggle()
          await settle()
          options.onRecord = onRecord
          void stop()
          media.give(RECORDING)
          await settle()

          expect(onFirstRecord).not.toHaveBeenCalled()
          expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING)
        })

        it('should end by itself where it may not get longer', async () => {
          const {
            media,
            getState,
            onRecord,
            toggle
          } = setup({
            maxDuration: 3
          })

          toggle()
          await vi.advanceTimersByTimeAsync(2999)

          expect(media.stop).not.toHaveBeenCalled()

          await vi.advanceTimersByTimeAsync(1)

          expect(media.stop).toHaveBeenCalledOnce()

          media.give(RECORDING)
          await vi.advanceTimersByTimeAsync(5000)

          expect(media.stop).toHaveBeenCalledOnce()
          expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING)
          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            time: 3
          })
        })

        it('should say why it has no microphone, until the next press', async () => {
          const error = new DOMException('Permission denied', 'NotAllowedError')
          const {
            media,
            getState,
            toggle
          } = setup()

          mockMicrophone().mockRejectedValueOnce(error)
          toggle()
          await settle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            error
          })
          expect(media.start).not.toHaveBeenCalled()

          toggle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            waiting: true
          })

          await settle()

          expect(media.start).toHaveBeenCalledOnce()
        })

        it('should say so on a page that may have no microphone, each time', async () => {
          const { getState, toggle } = setup()

          vi.spyOn(Navigator.prototype, 'mediaDevices', 'get').mockReturnValue(undefined as never)

          for (let time = 0; time < 2; time++) {
            toggle()

            expect(getState()?.waiting).toBe(true)

            await settle()

            expect(getState()).toEqual({
              ...IDLE_RECORDER,
              error: expect.any(TypeError) as Error
            })
          }
        })

        it('should say why it has failed midway, and close the microphone', async () => {
          const error = new DOMException('The encoder failed', 'UnknownError')
          const {
            media,
            getState,
            onRecord,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(2000)
          media.fail(error)
          // As a browser does after a failure
          media.give(RECORDING)
          await vi.advanceTimersByTimeAsync(2000)

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            time: 2,
            error
          })
          expect(onRecord).not.toHaveBeenCalled()
          expect(isOn(microphone)).toBe(false)
        })

        it('should open the microphone only once what records is ready for it', async () => {
          const { promise, resolve } = Promise.withResolvers<undefined>()
          const media = createFakeRecorder()
          const { getState, toggle } = setup({
            async createMediaRecorder(openMicrophone) {
              // Its code, that comes with the first press
              await promise

              expect(await openMicrophone()).toBe(microphone)

              return media
            }
          })

          toggle()
          await settle()

          expect(getState()?.waiting).toBe(true)
          expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled()

          resolve(undefined)
          await settle()

          expect(getState()?.recording).toBe(true)
          expect(media.start).toHaveBeenCalledOnce()
        })

        it('should ask for no microphone where nothing can record it', async () => {
          const error = new DOMException('There is no encoder', 'NotSupportedError')
          const { getState, toggle } = setup({
            createMediaRecorder: () => Promise.reject(error)
          })

          toggle()
          await settle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            error
          })
          expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled()
        })

        it('should say so where that is thrown at once, and try again at the next press', async () => {
          const error = new DOMException('There is no encoder', 'NotSupportedError')
          const createMediaRecorder = vi.fn(() => {
            throw error
          })
          const { getState, toggle } = setup({
            createMediaRecorder
          })

          toggle()
          await settle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            error
          })

          toggle()

          expect(createMediaRecorder).toHaveBeenCalledTimes(2)
        })

        it('should close the microphone where what records fails with it', async () => {
          const error = new DOMException('The encoder failed', 'UnknownError')
          const { getState, toggle } = setup({
            async createMediaRecorder(openMicrophone) {
              await openMicrophone()

              throw error
            }
          })

          toggle()
          await settle()

          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            error
          })
          expect(isOn(microphone)).toBe(false)
        })

        it('should open one microphone, however many times it is asked for', async () => {
          const media = createFakeRecorder()
          const { toggle, stop } = setup({
            async createMediaRecorder(openMicrophone) {
              expect(await openMicrophone()).toBe(await openMicrophone())

              return media
            }
          })

          toggle()
          await settle()

          expect(media.start).toHaveBeenCalledOnce()
          expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledOnce()

          void stop()
          await settle()

          expect(isOn(microphone)).toBe(false)
        })

        it('should take an empty file for a failure', async () => {
          const {
            media,
            getState,
            onRecord,
            toggle
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(2000)
          // As Safari does where the microphone goes
          media.give(new Blob())
          await settle()

          expect(onRecord).not.toHaveBeenCalled()
          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            time: 2,
            error: new Error('Nothing is recorded')
          })
        })
      })

      describe('stop', () => {
        it('should give the recording once its owner has it', async () => {
          const {
            media,
            onRecord,
            toggle,
            stop
          } = setup()

          toggle()
          await settle()

          const recording = stop().then((blob) => {
            expect(onRecord).toHaveBeenCalledOnce()

            return blob
          })

          media.give(RECORDING)

          await expect(recording).resolves.toBe(RECORDING)
        })

        it('should give one recording to all who end it', async () => {
          const {
            media,
            onRecord,
            toggle,
            stop
          } = setup()

          toggle()
          await vi.advanceTimersByTimeAsync(1000)
          toggle()

          const recordings = Promise.all([stop(), stop()])

          media.give(RECORDING)

          await expect(recordings).resolves.toEqual([RECORDING, RECORDING])
          expect(media.stop).toHaveBeenCalledOnce()
          expect(onRecord).toHaveBeenCalledOnce()
        })

        it('should give nothing where nothing is recorded, though something was', async () => {
          const {
            media,
            toggle,
            stop
          } = setup()

          await expect(stop()).resolves.toBeUndefined()

          toggle()
          await settle()
          void stop()
          media.give(RECORDING)
          await settle()

          await expect(stop()).resolves.toBeUndefined()
        })

        it('should give nothing where the recording fails, nor once it has failed', async () => {
          const error = new DOMException('The encoder failed', 'UnknownError')
          const {
            media,
            getState,
            toggle,
            stop
          } = setup()

          toggle()
          await settle()

          const recording = stop()

          media.fail(error)

          await expect(recording).resolves.toBeUndefined()

          toggle()
          await settle()
          media.fail(error)
          await settle()

          await expect(stop()).resolves.toBeUndefined()
          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            error
          })
        })

        it('should not wait for a microphone that nobody has allowed yet', async () => {
          const late = createMicrophone()
          const { promise, resolve } = Promise.withResolvers<MediaStream>()
          const {
            media,
            getState,
            toggle,
            stop
          } = setup()

          mockMicrophone().mockReturnValueOnce(promise)
          toggle()
          await settle()

          await expect(stop()).resolves.toBeUndefined()
          expect(getState()).toEqual(IDLE_RECORDER)

          resolve(late)
          await settle()

          expect(isOn(late)).toBe(false)
          expect(media.start).not.toHaveBeenCalled()
          expect(getState()).toEqual(IDLE_RECORDER)
        })
      })

      describe('cancel', () => {
        it('should drop the recording and close the microphone', async () => {
          const {
            media,
            getState,
            onRecord,
            toggle,
            cancel
          } = setup()

          // It gives what it has at once
          media.stop.mockImplementation(() => media.give(RECORDING))
          toggle()
          await vi.advanceTimersByTimeAsync(2000)
          cancel()
          await vi.advanceTimersByTimeAsync(2000)

          expect(media.stop).toHaveBeenCalledOnce()
          expect(onRecord).not.toHaveBeenCalled()
          expect(isOn(microphone)).toBe(false)
          expect(getState()).toEqual({
            ...IDLE_RECORDER,
            time: 2
          })
        })

        it('should leave alone a recording that is stopped', async () => {
          const {
            media,
            onRecord,
            toggle,
            stop,
            cancel
          } = setup()

          toggle()
          await settle()
          void stop()
          cancel()
          media.give(RECORDING)
          await settle()

          expect(media.stop).toHaveBeenCalledOnce()
          expect(onRecord).toHaveBeenCalledExactlyOnceWith(RECORDING)
        })

        it('should ask for no microphone once the start is dropped', async () => {
          const { promise, resolve } = Promise.withResolvers<undefined>()
          const onOpen = vi.fn()
          const {
            getState,
            toggle,
            cancel
          } = setup({
            async createMediaRecorder(openMicrophone) {
              await promise
              await openMicrophone().catch(onOpen)

              return createFakeRecorder()
            }
          })

          toggle()
          await settle()
          cancel()
          await settle()
          resolve(undefined)
          await settle()

          expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled()
          expect(onOpen).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
            name: 'AbortError'
          }))
          expect(getState()).toEqual(IDLE_RECORDER)
        })

        it('should let another recording start before the microphone of the first has come', async () => {
          const late = createMicrophone()
          const { promise, resolve } = Promise.withResolvers<MediaStream>()
          const {
            media,
            getState,
            toggle,
            cancel
          } = setup()

          mockMicrophone().mockReturnValueOnce(promise)
          toggle()
          await settle()
          cancel()
          await settle()
          toggle()
          await settle()
          resolve(late)
          await settle()

          expect(isOn(late)).toBe(false)
          expect(isOn(microphone)).toBe(true)
          expect(media.start).toHaveBeenCalledOnce()
          expect(getState()?.recording).toBe(true)
        })
      })

      describe('in the browser', () => {
        beforeEach(() => {
          vi.useRealTimers()
        })

        async function record() {
          const { promise, resolve } = Promise.withResolvers<Blob>()
          const onChange = vi.fn<(state: AudioRecorderState) => void>()
          const recorder = createAudioRecorder(() => ({
            onRecord: resolve
          }), onChange)

          append(`
            <button id="record">Record</button>
          `)
          get('record').addEventListener('click', recorder.toggle)
          // Nothing is heard on a page that nobody has pressed
          await userEvent.click(get('record'))
          await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith({
            ...IDLE_RECORDER,
            recording: true
          }))
          await new Promise(resolve => setTimeout(resolve, 400))

          return {
            ...recorder,
            recorded: promise
          }
        }

        async function measure(recording: Blob) {
          const audio = new Audio(URL.createObjectURL(recording))

          await new Promise((resolve, reject) => {
            audio.addEventListener('loadedmetadata', resolve)
            audio.addEventListener('error', reject)
          })

          return audio.duration
        }

        it('should record with its settings', async () => {
          const { recorded, stop } = await record()

          void stop()

          const recording = await recorded

          expect(recording.type).toMatch(/^audio\//)
          await expect(measure(recording)).resolves.toBeGreaterThan(0.2)
          expect(isOn(microphone)).toBe(false)
        })

        it('should keep what is recorded as the microphone goes', async () => {
          const { recorded } = await record()

          for (const track of microphone.getTracks()) {
            track.stop()
          }

          await expect(measure(await recorded)).resolves.toBeGreaterThan(0.2)
        })
      })

      describe('createMediaRecorder', () => {
        it('should take a MediaRecorder and what does as one', () => {
          expectTypeOf<MediaRecorder>().toExtend<MediaRecorderLike>()
          expectTypeOf<EventTarget & Pick<MediaRecorder, 'start' | 'stop'>>().toExtend<MediaRecorderLike>()
          expectTypeOf<EventTarget>().not.toExtend<MediaRecorderLike>()
        })
      })
    })
  })
})
