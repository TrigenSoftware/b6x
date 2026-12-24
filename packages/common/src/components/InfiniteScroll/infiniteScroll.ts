const PERCENT = 100

/**
 * Hear when the end of a list comes near what scrolls it, the window or a box such as a dialog: once, and
 * at once if it is near already.
 * @param end - The end of the list.
 * @param onNear - Called as it comes near.
 * @param ahead - How near that is, in heights of what scrolls it.
 * @returns A function that stops it.
 */
export function watchEnd(end: HTMLElement, onNear: () => void, ahead = 0.5) {
  const observer = new IntersectionObserver((entries) => {
    // The last one holds: a scroll as it starts may bring two at once
    if (entries.at(-1)!.isIntersecting) {
      observer.disconnect()
      onNear()
    }
  }, {
    // Never both: they add up. Safari 18 has only the one for the window, and tells of the end of a list
    // in a box when it is seen
    ['scrollMargin' in IntersectionObserver.prototype ? 'scrollMargin' : 'rootMargin']: `${ahead * PERCENT}%`
  })

  observer.observe(end)

  return () => observer.disconnect()
}
