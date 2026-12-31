import { isShortcut } from './events.ts'

interface Opening {
  /** What gets focus back */
  opener: HTMLElement | null | undefined
  /** The opening of the dialog or the popover that held the opener, if any */
  parent: Opening | undefined
}

// No on-screen keyboard is as low, in pixels. In a page zoomed in an iPhone tells of up to 8 fewer than are seen
const LEAST_KEYBOARD = 20

/** What opens something as a finger gives it focus: the on-screen keyboard, a list or a picker */
export const FIELDS = ':read-write, select, [type=color]'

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
 * a popover of its own: focus goes to what opened that one, or else to what the closed one stood by.
 * @param overlay - The dialog or the popover that closes.
 * @param anchor - What it stood by, if that may have focus.
 */
export function returnFocus(overlay: HTMLElement, anchor?: HTMLElement | null) {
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

  anchor?.focus({
    preventScroll: true
  })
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
 * press on nothing too, is not lost. By a press a control there takes focus in Safari too.
 * @param area - What the element is in.
 * @param onFocus - Called with each element there as it takes focus, and at once with one that has it already.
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
  const look = () => {
    const { activeElement } = document

    if (activeElement !== focused) {
      const last = focused

      focused = undefined

      if (area.contains(activeElement)) {
        focused = activeElement as HTMLElement
        options = {
          preventScroll: !focused.matches(':focus-visible')
        }
        onFocus(focused)
      } else if (isFocusLost(last)) {
        onLost(options)
      }
    }
  }
  // Safari and Firefox tell of no `focusout` as an element goes from the page
  const observer = new MutationObserver(look)

  observer.observe(area, {
    childList: true,
    subtree: true
  })
  // Safari gives focus by a press only to what has a `tabindex` of its own
  area.addEventListener('mousedown', () => {
    for (const control of area.querySelectorAll<HTMLElement>('a[href], button, input')) {
      control.tabIndex ||= 0
    }
  }, {
    signal
  })
  // It may be there already: in React `autoFocus` and the start of a dialog come before the effect that calls this
  look()
  area.addEventListener('focusin', look, {
    signal
  })
  // Once the element has gone: Chrome tells of it before
  area.addEventListener('focusout', () => queueMicrotask(look), {
    signal
  })

  return () => {
    controller.abort()
    observer.disconnect()
    queueMicrotask(look)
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
 * Where what is seen starts, as a rectangle is counted. Chrome counts that from the top of the window, which the
 * on-screen keyboard moves out of sight. An iPhone counts it from what is seen, so there it is 0.
 * @returns The place, in pixels. What is seen is as high as the `visualViewport`.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getSeenTop() {
  // Less than 0 on an iPhone while `pageTop` is still the one of before a scroll
  return Math.max(visualViewport!.pageTop - scrollY, 0)
}

/**
 * Whether the main pointer is a finger.
 * @returns Whether it is, as on a phone.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isTouch() {
  return matchMedia('(pointer: coarse)').matches
}

// Whether a dialog starts with an element under a finger. Focus stays on the dialog then, as a field would raise the
// on-screen keyboard over it. Only a checked radio takes it: that raises none, and a long list opens at what is chosen
function startUnderFinger(element: HTMLElement, options?: FocusOptions) {
  const isStart = element.tabIndex >= 0 && isUsable(element)

  if (isStart && element.matches('[type=radio]:checked')) {
    element.focus({
      ...options,
      // An iPhone would draw the ring after a tap too
      focusVisible: false
    })
  }

  return isStart
}

/**
 * Take focus from a dialog itself, or from a popover that starts as one does, to what it starts with: the first
 * control below its header, and one in the header, where Close stands, only when there is none below. While that is
 * on its way, `aria-busy`, focus waits for it on the dialog, and goes to nothing below it. Under a finger it stays
 * there, unless that is a checked radio.
 * @param overlay - The open dialog or popover. When focus is elsewhere, as its contents have taken it, nothing
 * happens.
 * @param options - Those of `focus()`.
 */
export function focusDialog(overlay: HTMLElement, options?: FocusOptions) {
  if (document.activeElement !== overlay) {
    return
  }

  const start = isTouch() ? startUnderFinger : tryFocus

  // First below its header, then anywhere. By `:scope` the header is its own: it may stand in that of another
  for (const place of [':not([data-part=header], :scope [data-part=header] *)', '']) {
    // All but a radio that is no Tab stop, as another one of its group is checked
    for (const element of overlay.querySelectorAll<HTMLElement>(`${place}:not([type=radio]:not(:checked, :indeterminate))`)) {
      // Not one in a hidden step. Its boxes first: while a stylesheet is on its way, Safari 26 takes all that is new
      // for hidden until it lays the page out. One that `visibility` hides counts: a shape may be held back for a
      // moment, so that a quick load shows none
      if (element.ariaBusy === 'true' && element.getClientRects().length && element.checkVisibility()) {
        // At each change it looks again: another busy part may have come instead
        const observer = new MutationObserver(() => {
          observer.disconnect()
          focusDialog(overlay, options)
        })

        observer.observe(overlay, {
          attributeFilter: ['aria-busy'],
          childList: true,
          subtree: true
        })
        return
      }

      if (start(element, options)) {
        return
      }
    }
  }
}

/**
 * Start focus in a popover as it opens, by the rules of a dialog, or anew in a dialog whose contents have changed: at
 * its next step, or after a button that goes with its own press. It knows nothing of `autoFocus`: a control with that
 * has focus as it comes, and loses it here.
 * @param overlay - The dialog or the popover, with its contents in it. When it is not open, nothing happens.
 * @param options - Those of `focus()`.
 */
export function startFocus(overlay: HTMLElement, options?: FocusOptions) {
  overlay.focus(options)
  focusDialog(overlay, options)
}

/**
 * Whether an element opens something as it takes focus: under a finger a field raises the on-screen
 * keyboard, and on an iPhone a select opens its list, a date or a color its picker.
 * @param element - The element.
 * @returns Whether it does, so that only a press may give it focus.
 */
/* @__NO_SIDE_EFFECTS__ */
export function opensOnFocus(element: Element | null | undefined) {
  return isTouch() && element?.matches(FIELDS)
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
