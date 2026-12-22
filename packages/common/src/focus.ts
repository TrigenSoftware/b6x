interface Opening {
  /** What gets focus back */
  opener: HTMLElement | null | undefined
  /** The opening of the dialog or the popover that held the opener, if any */
  parent: Opening | undefined
}

let openings: WeakMap<Element, Opening> | undefined

/**
 * Remember what gets focus back from a dialog or a popover, for `returnFocus`.
 * @param overlay - The dialog or the popover, not open yet.
 * @param opener - What gets it back, if anything does.
 */
export function rememberFocus(overlay: HTMLElement, opener: HTMLElement | null | undefined) {
  openings ??= new WeakMap()
  openings.set(overlay, {
    opener,
    // With neither around the opener the map is asked for nothing, and answers `undefined`
    parent: openings.get(opener?.closest('dialog, [popover]') as Element)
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

/**
 * Whether the on-screen keyboard is up.
 * @returns Whether it takes a part of the window.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isKeyboardUp() {
  // A pixel less is no keyboard, as Firefox rounds `innerHeight` up
  return visualViewport!.height < innerHeight - 1
}

/**
 * Whether the main pointer is a finger.
 * @returns Whether it is, as on a phone.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isTouch() {
  return matchMedia('(pointer: coarse)').matches
}

/**
 * Whether an element opens something as it takes focus: under a finger a field raises the on-screen
 * keyboard, and on an iPhone a select opens its list, a date or a color its picker.
 * @param element - The element.
 * @returns Whether it does, so that only a press may give it focus.
 */
/* @__NO_SIDE_EFFECTS__ */
export function opensOnFocus(element: Element | null) {
  return isTouch() && element?.matches(':read-write, select, [type=color]')
}

/**
 * Whether a key is for something else than an area: a shortcut, one pressed away from the area and from
 * the dialog it is in, or one that what has focus takes itself, as a field or a player does.
 * @param area - What would take the key.
 * @param event - The event of the key, once everything under the document has heard it.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isKeyTaken(area: Element, {
  target,
  key,
  defaultPrevented,
  altKey,
  ctrlKey,
  metaKey,
  shiftKey
}: KeyboardEvent) {
  const element = target as Element

  return defaultPrevented || altKey || ctrlKey || metaKey
    // With an arrow it makes a selection longer, and many a keyboard has no plus without it
    || (shiftKey && key !== '+')
    || !(area.closest('dialog') ?? area).contains(element)
    || element.closest(':read-write, input, select, audio, video')
}
