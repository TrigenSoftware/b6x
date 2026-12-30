function getMiddle(element: Element) {
  const { left, right } = element.getBoundingClientRect()

  return (left + right) / 2
}

/**
 * The way that the pages of a carousel go.
 * @param root - The carousel.
 * @returns 1 from left to right, and -1 the other way round.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getWay(root: Element) {
  return root.matches(':dir(rtl)') ? -1 : 1
}

/**
 * How far each page is from the middle of its carousel. The layout tells it: what is drawn may be smaller, in a
 * dialog that grows as it opens.
 * @param root - The carousel.
 * @returns How much there is to scroll to each.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getAsides(root: HTMLElement) {
  const middle = root.scrollLeft + root.clientWidth / 2
  let start: number | undefined

  return Array.from(root.children, (page) => {
    if (page instanceof HTMLElement) {
      start ??= page.offsetParent === root ? 0 : root.offsetLeft + root.clientLeft

      return page.offsetLeft + page.offsetWidth / 2 - start - middle
    }

    // Of an `<svg>` the layout tells nothing
    return getMiddle(page) - getMiddle(root)
  })
}

/**
 * The page that is in view, or the nearest to that.
 * @param asides - How far each page is from the middle.
 * @returns Its index, or -1 where there are no pages.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getNearest(asides: number[]) {
  const distances = asides.map(Math.abs)

  return distances.indexOf(Math.min(...distances))
}
