import {
  FIELDS,
  tryFocus,
  watchLostFocus
} from '../../focus.ts'

const PERCENT = 100

/* @__NO_SIDE_EFFECTS__ */
function getScroller(end: HTMLElement) {
  // Not `body`: its `overflow` goes to the window
  for (let box = end.parentElement; box && box !== document.body; box = box.parentElement) {
    const style = getComputedStyle(box)

    // What only cuts its sides scrolls by its style too, but is as high as the list. Not by `innerHeight`: on a phone
    // a box of `100vh` is higher
    if (/auto|scroll/.test(style.overflowY) && box.clientHeight <= outerHeight) {
      return box
    }

    // Out of the flow, as a dialog or a popover is, it may be scrolled by nothing round it
    if (/absolute|fixed/.test(style.position)) {
      return
    }
  }
}

/**
 * Hear when the end of a list comes near what scrolls it, the window or a box such as a dialog: once, and
 * at once if it is near already.
 * @param end - The end of the list.
 * @param onNear - Called as it comes near.
 * @param ahead - How near that is, in heights of what scrolls it.
 * @returns A function that stops it.
 */
export function watchEnd(end: HTMLElement, onNear: () => void, ahead = 0.5) {
  const root = getScroller(end)
  const observer = new IntersectionObserver((entries) => {
    // The last one holds: a scroll as it starts may bring two at once
    if (entries.at(-1)!.isIntersecting) {
      observer.disconnect()
      onNear()
    }
  }, {
    root,
    // `scrollMargin` where there is no box: for the window, or a `body` that scrolls itself. Not for a box: what cuts
    // it, such as a dialog with `overflow: clip`, cuts the margin too, and Safari 18 has none. Never both: they add up
    [!root && 'scrollMargin' in IntersectionObserver.prototype ? 'scrollMargin' : 'rootMargin']: `${ahead * PERCENT}%`
  })

  observer.observe(end)

  return () => observer.disconnect()
}

/**
 * Hand focus on as what has it in the end of a list goes, such as a button that asks again: to the last
 * control of the last row that is no field, or with none to the row itself. The next stop of Tab is then in the
 * first of the rows that come, and from where the button was Tab would pass over them all.
 * @param end - The end of the list, right after it or alone in a box that is.
 * @returns A function that stops it, to be called as the end goes from the page: focus that goes with it is
 * handed on too.
 */
export function watchFocus(end: HTMLElement) {
  let row: HTMLElement

  return watchLostFocus(end, () => {
    let list: Element = end

    while (list.parentElement && !list.previousElementSibling) {
      list = list.parentElement
    }

    list = list.previousElementSibling ?? list
    // Now, as by the time focus is lost new rows may have come. A list with none yet is the place itself
    row = (list.lastElementChild ?? list) as HTMLElement
  }, (options) => {
    // To no field: under a finger it would raise the on-screen keyboard
    const controls = [row, ...row.querySelectorAll<HTMLElement>(`:not(${FIELDS})`)]

    if (!controls.findLast(control => tryFocus(control, options))) {
      row.tabIndex = -1
      row.focus(options)
    }
  })
}
