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
