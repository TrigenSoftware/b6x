import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  get
} from '../../page.mock.ts'
import { createRecording } from '../../recording.mock.ts'
import {
  getAudioButtonId,
  getAudioPositionId,
  getPositionValue,
  pressAudioButton,
  pressPositionKey,
  seekAudio,
  watchAudio
} from './audioPlayer.ts'

const LENGTH = 20

function appendPlayer(src = createRecording(LENGTH)) {
  append(`
    <audio id="note" src="${src}"></audio>
    <button id="note-button">Play</button>
    <input id="note-position" type="range" aria-label="Position" max="${LENGTH * 1000}" value="7500">
  `)

  const audio = get<HTMLAudioElement>('note')

  get('note-button').addEventListener('click', () => {
    void pressAudioButton(audio)
  })

  return audio
}

// The browser tells of an error, and leaves it on the element
function breakPlayer(audio: HTMLMediaElement) {
  Object.defineProperty(audio, 'error', {
    configurable: true,
    value: {}
  })
  audio.dispatchEvent(new Event('error'))
}

function getRange() {
  return get<HTMLInputElement>('note-position')
}

describe('common', () => {
  describe('components', () => {
    describe('AudioPlayer', () => {
      describe('audioPlayer', () => {
        afterEach(() => {
          document.body.replaceChildren()
          vi.useRealTimers()
        })

        describe('getAudioButtonId', () => {
          it('should derive the id of the button from that of the player', () => {
            expect(getAudioButtonId('note')).toBe('note-button')
          })
        })

        describe('getAudioPositionId', () => {
          it('should derive the id of the position from that of the player', () => {
            expect(getAudioPositionId('note')).toBe('note-position')
          })
        })

        describe('getPositionValue', () => {
          it('should give a time in milliseconds, and none that is not known', () => {
            expect(getPositionValue(7.5)).toBe(7500)
            expect(getPositionValue(undefined)).toBe(0)
          })

          it('should not end before the recording does', () => {
            expect(getPositionValue(7.5001)).toBe(7501)
          })
        })

        describe('watchAudio', () => {
          it('should tell of the recording at once, and of its length once that is known', async () => {
            const onChange = vi.fn()

            watchAudio(appendPlayer(), onChange)

            expect(onChange).toHaveBeenCalledExactlyOnceWith({
              playing: false,
              failed: false,
              time: 0,
              duration: undefined
            })
            await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith({
              playing: false,
              failed: false,
              time: 0,
              duration: LENGTH
            }))
          })

          it('should tell as it plays, goes on and is paused', async () => {
            const onChange = vi.fn()

            watchAudio(appendPlayer(), onChange)
            await userEvent.click(get('note-button'))

            await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              playing: true,
              time: expect.toSatisfy((time: number) => time > 0)
            })))

            await userEvent.click(get('note-button'))

            await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              playing: false
            })))
          })

          it('should tell of a failure, and that one which was to play does not', async () => {
            const onChange = vi.fn()
            const audio = appendPlayer('/none.wav')

            watchAudio(audio, onChange)
            void pressAudioButton(audio)

            await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith({
              playing: false,
              failed: true,
              time: 0,
              duration: undefined
            }))
          })

          it('should tell of no failure when the recording comes after an error, as in Safari 18', async () => {
            const onChange = vi.fn()
            const audio = appendPlayer()

            watchAudio(audio, onChange)
            await pressAudioButton(audio)
            vi.useFakeTimers()
            getRange().focus()
            breakPlayer(audio)
            audio.dispatchEvent(new Event('loadedmetadata'))
            vi.advanceTimersByTime(1000)
            audio.dispatchEvent(new Event('timeupdate'))

            expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              playing: true
            }))
            expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({
              failed: true
            }))
            expect(getRange()).toHaveFocus()

            // Now it does not come
            breakPlayer(audio)
            vi.advanceTimersByTime(300)

            expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              playing: false,
              failed: true
            }))
          })

          it('should tell of a failure at once when it has failed before', () => {
            const onChange = vi.fn()
            const audio = appendPlayer()

            breakPlayer(audio)
            watchAudio(audio, onChange)

            expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
              failed: true
            }))
          })

          it('should give focus from the position to the button as it fails', async () => {
            const audio = appendPlayer()

            watchAudio(audio, vi.fn())
            getRange().focus()
            audio.src = '/none.wav'

            await vi.waitFor(() => expect(get('note-button')).toHaveFocus())
          })

          it('should leave focus where it is as it fails elsewhere', async () => {
            const onChange = vi.fn()

            append('<button id="save">Save</button>')
            get('save').focus()
            watchAudio(appendPlayer('/none.wav'), onChange)

            await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              failed: true
            })))
            expect(get('save')).toHaveFocus()
          })

          it('should stop, and tell that nothing is known any more', () => {
            const onChange = vi.fn()
            const audio = appendPlayer()

            audio.currentTime = 7.5

            const stop = watchAudio(audio, onChange)

            expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
              time: 7.5
            }))

            vi.useFakeTimers()
            breakPlayer(audio)
            onChange.mockClear()
            stop()
            audio.dispatchEvent(new Event('timeupdate'))
            vi.advanceTimersByTime(1000)

            expect(onChange).toHaveBeenCalledExactlyOnceWith({
              playing: false,
              failed: false,
              time: 0,
              duration: undefined
            })
          })
        })

        describe('pressAudioButton', () => {
          it('should play and pause', async () => {
            const audio = appendPlayer()

            await userEvent.click(get('note-button'))

            expect(audio.paused).toBe(false)

            await userEvent.click(get('note-button'))

            expect(audio.paused).toBe(true)
          })

          it('should not throw when it is paused before it has begun', async () => {
            const audio = appendPlayer()
            const pressed = pressAudioButton(audio)

            audio.pause()

            await expect(pressed).resolves.toBeUndefined()
          })

          it('should pause one that has come after an error, as in Safari 18', async () => {
            const audio = appendPlayer()
            const onLoad = vi.spyOn(audio, 'load')

            watchAudio(audio, vi.fn())
            await pressAudioButton(audio)
            breakPlayer(audio)
            await pressAudioButton(audio)

            expect(audio.paused).toBe(true)
            expect(onLoad).not.toHaveBeenCalled()
          })

          it('should load it again after a failure, to go on from the same place', async () => {
            const audio = appendPlayer('/none.wav')

            await vi.waitFor(() => expect(audio.error).not.toBeNull())
            audio.currentTime = 7.5
            await pressAudioButton(audio)

            expect(audio.error).toBeNull()
            expect(audio.currentTime).toBe(7.5)
            expect(audio.paused).toBe(true)
          })
        })

        describe('seekAudio', () => {
          it('should go to a place, and tell of it at once', async () => {
            const audio = appendPlayer()

            await vi.waitFor(() => expect(audio.duration).toBe(LENGTH))

            expect(seekAudio(audio, 7500)).toEqual({
              playing: false,
              failed: false,
              time: 7.5,
              duration: LENGTH
            })
            expect(audio.currentTime).toBe(7.5)
            expect(seekAudio(audio, 5000).time).toBe(5)
            expect(audio.currentTime).toBe(5)
          })

          it('should go to the first and the last of many places as it plays, and tell of the last at once', async () => {
            const onSeeking = vi.fn()
            const audio = appendPlayer()

            await pressAudioButton(audio)
            audio.addEventListener('seeking', onSeeking)
            seekAudio(audio, 3000)

            expect(audio.currentTime).toBe(3)

            seekAudio(audio, 6000)
            seekAudio(audio, 9000)

            expect(seekAudio(audio, 12_000).time).toBe(12)
            expect(audio.currentTime).toBeLessThan(4)

            await vi.waitFor(() => expect(audio.currentTime).toBeGreaterThanOrEqual(12))
            // The word of a place comes a moment after it
            await vi.waitFor(() => expect(onSeeking).toHaveBeenCalledTimes(2))
            expect(audio.paused).toBe(false)
          })

          it('should go on from the last place once it is there', async () => {
            const audio = appendPlayer()

            await pressAudioButton(audio)
            seekAudio(audio, 3000)
            seekAudio(audio, 12_000)
            await vi.waitFor(() => expect(audio.currentTime).toBeGreaterThan(12))

            const onChange = vi.fn()

            watchAudio(audio, onChange)
            await vi.waitFor(() => expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              time: expect.toSatisfy((time: number) => time > 12)
            })))
          })

          it('should not take a place to the recording that comes next', async () => {
            const onChange = vi.fn()
            const audio = appendPlayer()

            watchAudio(audio, onChange)
            await pressAudioButton(audio)
            seekAudio(audio, 3000)
            seekAudio(audio, 12_000)
            audio.src = createRecording(LENGTH)
            await new Promise(resolve => setTimeout(resolve, 400))

            expect(audio.currentTime).toBe(0)
            expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
              time: 0
            }))
          })
        })

        describe('pressPositionKey', () => {
          function appendPosition() {
            appendPlayer()
            getRange().addEventListener('keydown', event => pressPositionKey(event, 5))
            getRange().focus()
          }

          it('should go by a step of seconds, and to the ends', async () => {
            appendPosition()
            await userEvent.keyboard('{ArrowRight}')

            expect(getRange()).toHaveValue('12500')

            await userEvent.keyboard('{ArrowUp}{ArrowUp}')

            expect(getRange()).toHaveValue('20000')

            await userEvent.keyboard('{ArrowLeft}')

            expect(getRange()).toHaveValue('15000')

            await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')

            expect(getRange()).toHaveValue('0')
          })

          it('should go to the other side where the text does', async () => {
            appendPosition()
            getRange().dir = 'rtl'
            await userEvent.keyboard('{ArrowRight}')

            expect(getRange()).toHaveValue('2500')

            await userEvent.keyboard('{ArrowLeft}')

            expect(getRange()).toHaveValue('7500')
          })

          it('should tell of it as the browser tells of a step of its own', async () => {
            const onInput = vi.fn()
            const onChange = vi.fn()

            appendPosition()
            document.body.addEventListener('input', onInput, {
              once: true
            })
            document.body.addEventListener('change', onChange, {
              once: true
            })
            await userEvent.keyboard('{ArrowRight}')

            expect(onInput).toHaveBeenCalledOnce()
            expect(onChange).toHaveBeenCalledOnce()
          })

          it('should leave the other keys to the browser, and one that is prevented', async () => {
            appendPosition()
            await userEvent.keyboard('{End}')

            expect(getRange()).toHaveValue('20000')

            getRange().addEventListener('keydown', event => event.preventDefault(), {
              capture: true
            })
            await userEvent.keyboard('{ArrowLeft}')

            expect(getRange()).toHaveValue('20000')
          })

          it('should do nothing by a shortcut', async () => {
            appendPosition()
            await userEvent.keyboard('{Control>}{ArrowRight}{/Control}')

            expect(getRange()).not.toHaveValue('12500')
          })
        })
      })
    })
  })
})
