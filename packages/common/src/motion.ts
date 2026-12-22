// What takes each element that is on its way out of the top layer
let leavings: WeakMap<HTMLElement, () => void> | undefined

/**
 * Make a change, and wait for the motion that the application gives it: the transitions and the animations
 * that it starts, until they end or give way to others. With none it is over at once.
 * @param element - What moves, its backdrop and its contents too.
 * @param change - Makes the change.
 * @param onEnd - Called once the motion is over.
 */
export function startMotion(element: HTMLElement, change: () => void, onEnd: () => void) {
  const options = {
    subtree: true
  }
  const running = element.getAnimations(options)

  change()

  // What ran before, such as a spinner, may never end
  const started = element.getAnimations(options).filter(animation => !running.includes(animation))

  if (started.length) {
    void Promise.allSettled(started.map(({ finished }) => finished)).then(onEnd)
  } else {
    onEnd()
  }
}

/**
 * Whether an element is on its way out.
 * @param element - The element.
 * @returns Whether it is leaving.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isHiding(element: HTMLElement) {
  return 'hiding' in element.dataset
}

/**
 * End the way out of an element, gone or turned back.
 * @param element - The element.
 */
export function stopHiding(element: HTMLElement) {
  leavings?.delete(element)
  delete element.dataset.hiding
}

/**
 * Send an element of the top layer out: it stays there with `data-hiding` until the motion that the
 * attribute starts is over. Taken out of the top layer first, it would be gone before that: only Chrome
 * keeps it over the page.
 * @param element - The element.
 * @param how - The value of `data-hiding`: empty, or the name of a way out of its own.
 * @param onHidden - Takes it out of the top layer. Not called when it has turned back.
 */
export function startHiding(element: HTMLElement, how: string, onHidden: () => void) {
  leavings ??= new WeakMap()
  leavings.set(element, onHidden)
  startMotion(element, () => {
    element.dataset.hiding = how
  }, () => {
    // Not one that has turned back since
    if (leavings!.get(element) === onHidden) {
      onHidden()
    }
  })
}
