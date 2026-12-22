/**
 * Add to the page.
 * @param html - What to add, after what is there.
 */
export function append(html: string) {
  document.body.insertAdjacentHTML('beforeend', html)
}

/**
 * Get an element of the page.
 * @param id - Its id.
 * @returns The element.
 */
export function get<T extends HTMLElement>(id: string) {
  return document.getElementById(id) as T
}

/**
 * Scroll the page at once, and wait until it has heard of it.
 * @param top - Where to.
 */
export async function scrollPage(top: number) {
  scrollTo({
    top,
    behavior: 'instant'
  })

  // The event of it comes with the next frame, and one of the page before may too
  for (let frame = 0; frame < 2; frame++) {
    await new Promise(requestAnimationFrame)
  }
}
