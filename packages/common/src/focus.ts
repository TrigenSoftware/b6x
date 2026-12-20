interface Opening {
  /** What had focus before it */
  opener: HTMLElement | null
  /** The opening of the dialog or the popover that held the opener, if any */
  parent: Opening | undefined
}

let openings: WeakMap<Element, Opening> | undefined

/**
 * Remember what has focus as a dialog or a popover opens, for `returnFocus`.
 * @param overlay - The dialog or the popover, not open yet.
 * @param opener - What gets focus back.
 */
export function rememberFocus(
  overlay: HTMLElement,
  // What can have focus has the method to take it, a link of an SVG too
  opener = document.activeElement as HTMLElement | null
) {
  const parent = opener?.closest('dialog, [popover]')

  openings ??= new WeakMap()
  openings.set(overlay, {
    opener,
    parent: parent ? openings.get(parent) : undefined
  })
}

/**
 * Give focus back to what had it before a dialog or a popover. That may have gone with a dialog or
 * a popover of its own: focus goes to what opened that one.
 * @param overlay - The dialog or the popover that closes.
 */
export function returnFocus(overlay: HTMLElement) {
  for (let opening = openings?.get(overlay); opening; opening = opening.parent) {
    const { opener } = opening

    opener?.focus({
      preventScroll: true
    })

    // What is in the closed one still counts as focused for a moment
    if (document.activeElement === opener && !overlay.contains(opener)) {
      return
    }
  }
}
