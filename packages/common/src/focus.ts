import { isShortcut } from './events.ts'

interface Opening {
  /** What gets focus back */
  opener: HTMLElement | null | undefined
  /** The opening of the dialog or the popover that held the opener, if any */
  parent: Opening | undefined
}

// No on-screen keyboard is as low, in pixels. In a page zoomed in an iPhone tells of up to 8 fewer than are seen
const LEAST_KEYBOARD = 20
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
 * Give focus to an element if it is a stop of Tab.
 * @param element - The element.
 * @param options - Those of `focus()`.
 * @returns Whether it has focus now: one that is disabled or hidden does not take it.
 */
export function tryFocus(element: HTMLElement, options?: FocusOptions) {
  if (element.tabIndex >= 0) {
    element.focus(options)
  }

  return document.activeElement === element
}

/**
 * Whether a control can be used: it is in the page, seen and not disabled.
 * @param control - The control.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isUsable(control: Element) {
  return !control.matches(':disabled') && control.checkVisibility({
    visibilityProperty: true
  })
}

/**
 * Whether focus has gone with the element that had it, such as a button that its own press disables or takes
 * out of the page: the browser leaves it to nobody then.
 * @param focused - What has had focus last.
 * @returns Whether it has.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isFocusLost(focused: Element | undefined) {
  return document.activeElement === document.body && focused && !isUsable(focused)
}

/**
 * Hear when focus goes with the element that has it, to hand it on. Focus that a person takes from there, by a
 * press on nothing too, is not lost.
 * @param area - What the element is in.
 * @param onFocus - Called with each element there as it takes focus.
 * @param onLost - Called with the options of `focus()` for what gets it next: the page follows the keyboard,
 * and a pointer keeps the place of the reader.
 * @returns A function that stops it. As the area goes from the page, focus that goes with it is heard of too.
 */
export function watchLostFocus(
  area: HTMLElement,
  onFocus: (focused: HTMLElement) => void,
  onLost: (options: FocusOptions) => void
) {
  const controller = new AbortController()
  const { signal } = controller
  let focused: HTMLElement | undefined
  let options: FocusOptions
  const check = () => {
    if (document.activeElement !== focused) {
      const isLost = isFocusLost(focused)

      focused = undefined

      if (isLost) {
        onLost(options)
      }
    }
  }
  // Safari and Firefox tell of no `focusout` as an element goes from the page
  const observer = new MutationObserver(check)

  observer.observe(area, {
    childList: true,
    subtree: true
  })
  area.addEventListener('focusin', ({ target }) => {
    focused = target as HTMLElement
    options = {
      preventScroll: !focused.matches(':focus-visible')
    }
    onFocus(focused)
  }, {
    signal
  })
  // Once the element has gone: Chrome tells of it before
  area.addEventListener('focusout', () => queueMicrotask(check), {
    signal
  })

  return () => {
    controller.abort()
    observer.disconnect()
    queueMicrotask(check)
  }
}

/**
 * Put the on-screen keyboard of a field down, and leave focus as it is. It comes up as a person presses the
 * field.
 * @param field - The field, in focus or just before it takes that.
 */
export function lowerKeyboard(field: HTMLElement) {
  const { inputMode } = field

  if (inputMode !== 'none') {
    const controller = new AbortController()
    const options = {
      signal: controller.signal
    }
    const restore = ({ isTrusted }: Event) => {
      // Not by the `click()` of a script
      if (isTrusted) {
        controller.abort()
        field.inputMode = inputMode
      }
    }

    field.inputMode = 'none'
    // As the press ends: the keyboard may scroll the page, and in Safari a press that has only started would
    // end on what has come under the finger
    field.addEventListener('click', restore, options)
    field.addEventListener('blur', restore, options)
  }
}

/**
 * Give focus to a field with the on-screen keyboard down, where it would cover what has been asked for. It
 * comes up as a person presses the field. One that has focus already is left as it is.
 * @param field - The field.
 */
export function focusWithoutKeyboard(field: HTMLInputElement | HTMLTextAreaElement) {
  if (document.activeElement !== field) {
    lowerKeyboard(field)
    field.focus()
  }
}

/**
 * Whether the on-screen keyboard is up.
 * @returns Whether it takes a part of the window.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isKeyboardUp() {
  // `scale` makes up for the zoom. Not against `innerHeight`: on an iPhone it shrinks with the keyboard too, at the
  // end of the page
  return visualViewport!.height * visualViewport!.scale < document.documentElement.clientHeight - LEAST_KEYBOARD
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
export function isKeyTaken(area: Element, event: KeyboardEvent) {
  const element = event.target as Element

  return event.defaultPrevented || isShortcut(event)
    // With an arrow it makes a selection longer, and many a keyboard has no plus without it
    || (event.shiftKey && event.key !== '+')
    || !(area.closest('dialog') ?? area).contains(element)
    || element.closest(':read-write, input, select, audio, video')
}
