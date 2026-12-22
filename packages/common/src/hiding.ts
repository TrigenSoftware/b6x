// What runs as an element leaves
let leavings: WeakMap<HTMLElement, Animation[]> | undefined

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
 * Send an element of the top layer out: it stays there with `data-hiding` until the transitions and
 * the animations that the attribute starts have run, its backdrop's and its contents' too. With none
 * it goes at once. Taken out of the top layer first, it would be gone before they run: only Chrome
 * keeps it over the page.
 * @param element - The element.
 * @param how - The value of `data-hiding`: empty, or the name of a way out of its own.
 * @param onHidden - Takes it out of the top layer. Not called when it has turned back.
 */
export function startHiding(element: HTMLElement, how: string, onHidden: () => void) {
  const options = {
    subtree: true
  }
  const running = element.getAnimations(options)

  element.dataset.hiding = how

  // What ran before, such as a spinner, may never end
  const leaving = element.getAnimations(options).filter(animation => !running.includes(animation))

  if (!leaving.length) {
    onHidden()
    return
  }

  leavings ??= new WeakMap()
  leavings.set(element, leaving)
  void Promise.allSettled(leaving.map(({ finished }) => finished)).then(() => {
    // Not one that has turned back since
    if (leavings!.get(element) === leaving) {
      onHidden()
    }
  })
}
