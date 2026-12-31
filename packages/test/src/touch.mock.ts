import { fireEvent } from '@testing-library/dom'

/**
 * Put fingers on an element.
 * @param target - The element.
 * @param type - The type of the event.
 * @param time - When, in milliseconds after the first second of the page.
 * @param fingers - How far down each is, and how far aside, in pixels.
 * @returns The event.
 */
export function touch(target: Element, type: string, time: number, ...fingers: [y: number, x?: number][]) {
  const event = new TouchEvent(type, {
    bubbles: true,
    cancelable: true,
    touches: fingers.map(([clientY, clientX = 0], identifier) => new Touch({
      identifier,
      target,
      clientX,
      clientY
    }))
  })

  Object.defineProperty(event, 'timeStamp', {
    value: 1000 + time
  })
  target.dispatchEvent(event)

  return event
}

/**
 * Describe the one finger on an element for an event of it.
 * @param target - The element.
 * @param clientY - How far down the finger is, in pixels.
 * @param clientX - How far aside.
 * @returns The options of the event.
 */
export function touchAt(target: Element, clientY: number, clientX = 0) {
  return {
    touches: [
      new Touch({
        identifier: 0,
        target,
        clientX,
        clientY
      })
    ]
  }
}

/**
 * Put a finger on an element, take it down or aside and let go of it, all within a moment.
 * @param target - The element.
 * @param down - How far down it goes, in pixels.
 * @param right - How far to the right.
 */
export function pull(target: Element, down: number, right = 0) {
  fireEvent.touchStart(target, touchAt(target, 0))
  fireEvent.touchMove(target, touchAt(target, down, right))
  fireEvent.touchEnd(target)
}

/**
 * Describe a finger in the middle of an element for a pointer event of it.
 * @param target - The element.
 * @returns The options of the event.
 */
export function pointAt(target: Element) {
  const { left, top, width, height } = target.getBoundingClientRect()

  return {
    pointerType: 'touch',
    isPrimary: true,
    clientX: left + width / 2,
    clientY: top + height / 2
  }
}

/**
 * Press twice with a finger, in the middle of an element.
 * @param target - The element.
 */
export function pressTwice(target: Element) {
  for (let press = 0; press < 2; press++) {
    fireEvent.pointerUp(target, pointAt(target))
  }
}

/**
 * Hold a finger on an element until the phone would open a menu.
 * @param target - The element.
 * @returns Whether it opens one.
 */
export function pressLong(target: Element) {
  return fireEvent(target, new PointerEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    pointerType: 'touch'
  }))
}
