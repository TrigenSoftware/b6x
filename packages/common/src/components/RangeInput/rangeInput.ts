import type { KeyEvent } from '../../events.types.ts'
import { refuseEvent } from '../../events.ts'

/**
 * Whether a key moves the thumb of a range, whatever is held with it: the browser does not look at that.
 * @param event - The event of the key.
 * @returns Whether it does.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isRangeKey(event: KeyEvent) {
  return /^(Arrow|End|Home|Page)/.test(event.key)
}

/**
 * Refuse a finger on a range: it moves the thumb by its own events, and not as a mouse does. The browser
 * holds each scroll for a listener that may refuse it, so this one is there only while the range is busy.
 * @param range - The range.
 * @returns A function that stops it.
 */
export function refuseTouch(range: HTMLElement) {
  range.addEventListener('touchstart', refuseEvent, true)

  return () => range.removeEventListener('touchstart', refuseEvent, true)
}
