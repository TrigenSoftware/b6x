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
 * Let the browser draw the page, and tell of what it does then: a scroll, a size, what is in sight.
 */
export async function drawPage() {
  // The word of it comes with the next frame, and that of the page before may too. What is in sight it
  // tells of last
  for (let frame = 0; frame < 2; frame++) {
    await new Promise(resolve => new IntersectionObserver(resolve).observe(document.body))
  }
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
  await drawPage()
}
