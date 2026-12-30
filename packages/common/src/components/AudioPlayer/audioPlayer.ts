import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import { isShortcut } from '../../events.ts'
import { getArrows } from '../../items.ts'

const MILLISECONDS = 1000
// As a recording plays, Safari 18 loses a place that is asked for less than 200 milliseconds after another
const SEEK_GAP = 300
// How long a recording may still come after an error, in milliseconds. Safari 18 tells of one as it first plays a WebM
// that has come whole, or goes to a place of it, and then loads that anew. The error stays on the element
const RECOVERY_TIME = 300
// Recordings that have just gone to a place, and the one asked for since then
let seeks: WeakMap<HTMLMediaElement, number | undefined> | undefined
// Recordings that have come after an error, or still may
let recovered: WeakSet<HTMLMediaElement> | undefined

/**
 * What a player tells of its recording.
 */
export interface AudioState {
  /**
   * It plays, or will as soon as enough of it has come.
   */
  playing: boolean
  /**
   * It could not be loaded. A press of the button loads it again.
   */
  failed: boolean
  /**
   * The place it is at, in seconds.
   */
  time: number
  /**
   * How long it is, in seconds, once that is known.
   */
  duration: number | undefined
}

/**
 * The state of a recording that nothing is known of yet, as on a server.
 */
export const UNKNOWN_AUDIO: AudioState = {
  playing: false,
  failed: false,
  time: 0,
  duration: undefined
}

/* @__NO_SIDE_EFFECTS__ */
function hasFailed(audio: HTMLMediaElement) {
  return Boolean(audio.error) && !recovered?.has(audio)
}

/* @__NO_SIDE_EFFECTS__ */
function readAudio(audio: HTMLMediaElement): AudioState {
  const {
    paused,
    currentTime,
    duration
  } = audio
  const failed = hasFailed(audio)

  return {
    // One that was to play as it failed is not paused
    playing: !paused && !failed,
    failed,
    time: seeks?.get(audio) ?? currentTime,
    // `NaN` until it is known, and `Infinity` of what has no end
    duration: Number.isFinite(duration) ? duration : undefined
  }
}

/**
 * The id of the button of a player.
 * @param id - The id of the player.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getAudioButtonId(id: string) {
  return `${id}-button`
}

/**
 * The id of the position of a player.
 * @param id - The id of the player.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getAudioPositionId(id: string) {
  return `${id}-position`
}

/**
 * The value of the position of a player, in milliseconds. With no `step` the thumb goes smoothly by them, and a
 * screen reader moves it by a part of its length: by a `step`, when there is one, and by nothing when that is
 * `any`.
 * @param seconds - A place of the recording, or its length.
 * @returns The value.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getPositionValue(seconds = 0) {
  // Not less than it is, or the end would stand before the end of the recording
  return Math.ceil(seconds * MILLISECONDS)
}

/**
 * Tell of the state of a recording, now and as it changes. As it fails there is no place to go to, so focus
 * goes from the position to the button, which loads it again: the owner may take the position away.
 * @param audio - What plays it, with the id of the player.
 * @param onChange - Called with the state.
 * @returns A function that stops it, and tells that nothing is known of the recording any more.
 */
export function watchAudio(audio: HTMLMediaElement, onChange: (state: AudioState) => void) {
  const controller = new AbortController()
  let failure: ReturnType<typeof setTimeout> | undefined
  const update = (event?: Event) => {
    const type = event?.type

    if (type === 'loadstart') {
      // A place of the recording before this one
      seeks?.delete(audio)
    } else if (type === 'loadedmetadata') {
      clearTimeout(failure)
    } else if (type === 'error') {
      recovered ??= new WeakSet()
      recovered.add(audio)
      failure = setTimeout(() => {
        recovered!.delete(audio)
        update()
      }, RECOVERY_TIME)
    }

    const state = readAudio(audio)

    if (state.failed && document.activeElement?.id === getAudioPositionId(audio.id)) {
      document.getElementById(getAudioButtonId(audio.id))?.focus()
    }

    onChange(state)
  }

  for (const type of [
    'play',
    'pause',
    'seeking',
    'timeupdate',
    'durationchange',
    'loadstart',
    'loadedmetadata',
    'error'
  ]) {
    audio.addEventListener(type, update, {
      signal: controller.signal
    })
  }

  // One in the page of a server may have come, or failed, before its script has
  update()

  return () => {
    clearTimeout(failure)
    controller.abort()
    // Whoever keeps the state may stay, with no recording or with the next one
    onChange(UNKNOWN_AUDIO)
  }
}

/**
 * Do what a press of the button of a player does: it plays the recording, pauses it, or, after a failure,
 * loads it again, to go on from the same place.
 * @param audio - What plays it.
 */
export async function pressAudioButton(audio: HTMLMediaElement) {
  if (hasFailed(audio)) {
    const { currentTime } = audio

    audio.load()
    audio.currentTime = currentTime
  } else if (audio.paused) {
    try {
      await audio.play()
    } catch { /* Paused before it has begun, or not loaded, and `watchAudio` tells of both */ }
  } else {
    audio.pause()
  }
}

function goTo(audio: HTMLMediaElement, time: number) {
  audio.currentTime = time

  if (!audio.paused) {
    seeks ??= new WeakMap()
    seeks.set(audio, undefined)
    setTimeout(() => {
      const next = seeks!.get(audio)

      seeks!.delete(audio)

      if (next !== undefined) {
        goTo(audio, next)
      }
    }, SEEK_GAP)
  }
}

/**
 * Go where the position of a player is moved. As the recording plays it follows a hand a few times a second,
 * and comes to the last place in any case.
 * @param audio - What plays it.
 * @param value - The value of the position.
 * @returns The state of the recording there.
 */
export function seekAudio(audio: HTMLMediaElement, value: number) {
  const time = value / MILLISECONDS

  if (seeks?.has(audio)) {
    seeks.set(audio, time)
  } else {
    goTo(audio, time)
  }

  return readAudio(audio)
}

/**
 * Do what a key does on the position of a player: an arrow goes by some seconds, as a step of the browser's
 * own would be a hundredth of the recording, however long that is. The range tells of it as it does of such
 * a step.
 * @param event - The `keydown` of the range.
 * @param step - How many seconds.
 */
export function pressPositionKey(event: KeyEvent & FocusingEvent, step: number) {
  const range = event.target as HTMLInputElement
  const [back, on] = getArrows(range)
  const length = getPositionValue(step)
  const steps: Record<string, number> = {
    [back]: -length,
    ArrowDown: -length,
    [on]: length,
    ArrowUp: length
  }

  if (event.key in steps && !event.defaultPrevented && !isShortcut(event)) {
    event.preventDefault()
    // The browser holds it to the ends
    range.valueAsNumber += steps[event.key]

    for (const type of ['input', 'change']) {
      range.dispatchEvent(new Event(type, {
        bubbles: true
      }))
    }
  }
}
