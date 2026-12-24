import {
  isFocusLost,
  tryFocus
} from '../../focus.ts'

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

/**
 * Hand focus on as what has it in the end of a list goes, such as a button that asks again: to the last link
 * or button of the last row, or with none to the row itself. The next stop of Tab is then in the first of the
 * rows that come, and from where the button was Tab would pass over them all.
 * @param end - The end of the list, right after it or alone in a box that is.
 * @returns A function that stops it, to be called as the end goes from the page: focus that goes with it is
 * handed on too.
 */
export function watchFocus(end: HTMLElement) {
  let focused: Element | undefined
  let row: HTMLElement
  let options: FocusOptions
  const handOn = () => {
    if (isFocusLost(focused)) {
      // To no field: under a finger it would raise the on-screen keyboard
      const controls = [row, ...row.querySelectorAll<HTMLElement>('a, button')]

      focused = undefined

      if (!controls.findLast(control => tryFocus(control, options))) {
        row.tabIndex = -1
        row.focus(options)
      }
    }
  }
  const observer = new MutationObserver(handOn)

  observer.observe(end, {
    childList: true,
    subtree: true
  })
  end.addEventListener('focusin', ({ target }) => {
    let list: Element = end

    while (list.parentElement && !list.previousElementSibling) {
      list = list.parentElement
    }

    list = list.previousElementSibling ?? list
    focused = target as Element
    // Now, as by the time focus is lost new rows may have come. A list with none yet is the place itself
    row = (list.lastElementChild ?? list) as HTMLElement
    // The page follows the keyboard, and a pointer keeps the place of the reader
    options = {
      preventScroll: !focused.matches(':focus-visible')
    }
  })

  return () => {
    observer.disconnect()
    // Once the end has gone
    queueMicrotask(handOn)
  }
}
