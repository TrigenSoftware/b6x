import { isComposing } from '../../events.ts'
import {
  isFocusLost,
  opensOnFocus,
  rememberFocus,
  returnFocus
} from '../../focus.ts'
import {
  isHiding,
  startHiding,
  stopHiding
} from '../../motion.ts'

const OPEN = ':popover-open'
let anchors: WeakMap<HTMLElement, HTMLElement | null> | undefined
// What has had focus last while a popover was open
let focused: Element | undefined

/**
 * Show a popover at its anchor, over the page, or turn back one on its way out.
 * @param popover - The popover to show, a `manual` one: the browser takes an `auto` one out of the
 * top layer before its way out, and in Safari Escape closes the dialog around it too.
 * @param anchor - What it stands by.
 */
export function showPopover(popover: HTMLElement, anchor: HTMLElement | null) {
  stopHiding(popover)
  popover.inert = false

  if (popover.matches(OPEN)) {
    // An anchor that goes away before the popover does leaves it where it is
    if (!anchor || anchor === anchors?.get(popover)) {
      return
    }

    popover.hidePopover()
  }

  anchors ??= new WeakMap()
  anchors.set(popover, anchor)

  // Focus goes back to what has it now, or else to the anchor: in Safari a press gives a button none,
  // and takes it to a dialog or a popover around
  const opener = [document.activeElement as HTMLElement, anchor].find(
    element => !(element?.matches('body, dialog, [popover]') || opensOnFocus(element))
  )

  rememberFocus(popover, opener)
  // Firefox puts it at the anchor it had before unless it has laid the page out without it
  popover.getBoundingClientRect()
  popover.showPopover({
    source: anchor ?? undefined
  })
}

/**
 * Give focus back as a popover goes, when it is still there: the page is in reach under a popover,
 * and focus may have moved on.
 * @param popover - The popover. With one that is not open nothing happens.
 */
export function leavePopover(popover: HTMLElement) {
  if (popover.matches(OPEN)) {
    // Such as with an item that its own press takes out of the page or disables
    const isLost = isFocusLost(focused)

    // Or it would be kept, and the page it was in with it
    focused = undefined

    if (isLost || popover.contains(document.activeElement)) {
      const anchor = anchors!.get(popover)

      returnFocus(popover, opensOnFocus(anchor) ? null : anchor)
    }
  }
}

/**
 * Send a popover out: it stays over the page with `data-hiding` while the motion of that runs, and
 * then closes. On its way out it is inert, so a press goes to what is under it.
 * @param popover - The popover to hide.
 * @param onHidden - Called once it has closed. Not called when it has turned back.
 */
export function hidePopover(popover: HTMLElement, onHidden: () => void) {
  if (!popover.matches(OPEN) || isHiding(popover)) {
    return
  }

  leavePopover(popover)
  popover.inert = true
  startHiding(popover, '', () => {
    popover.hidePopover()
    stopHiding(popover)
    onHidden()
  })
}

// A popover inside has the key first, and so has a dialog over it
function isCovered(popover: HTMLElement, target: Element) {
  const dialog = target.closest('dialog')

  return Boolean(popover.querySelector(`${OPEN}:not([data-hiding])`) || (dialog && !dialog.contains(popover)))
}

/**
 * Hear when an open popover is asked to close: by Escape, the back gesture, a press outside it, focus
 * that goes outside it or a breakpoint that hides its anchor. The anchor is not outside: a press on it is
 * for its own handler. A finger asks by its `touchend`: with that prevented it presses nothing on the page.
 * @param popover - The open popover.
 * @param getAnchor - Its anchor.
 * @param onCancel - Called with the event that asks.
 * @returns A function that stops it.
 */
export function watchPopover(
  popover: HTMLElement,
  getAnchor: () => HTMLElement | null,
  onCancel: (event: Event) => void
) {
  const controller = new AbortController()
  const options = {
    capture: true,
    signal: controller.signal
  }
  let pressed = false
  const isOutside = (event: Event) => {
    const target = event.target as Node

    return !popover.contains(target) && !getAnchor()?.contains(target)
  }
  const watchClose = () => {
    // The back gesture of Android. Where there is none of it, there is no such gesture either
    if ('CloseWatcher' in window) {
      new CloseWatcher(options).onclose = (event) => {
        // One is for one time, and the owner may keep the popover
        watchClose()
        onCancel(event)
      }
    }
  }

  watchClose()
  // Not in the capture phase: a control inside may keep the key for itself
  document.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape'
      && !event.defaultPrevented
      && !isComposing(event)
      && !isCovered(popover, event.target as Element)
    ) {
      // Or it closes the dialog around the popover too
      event.preventDefault()
      onCancel(event)
    }
  }, {
    signal: controller.signal
  })
  document.addEventListener('focusin', (event) => {
    focused = event.target as Element

    // Not on what the popover stands in, such as a dialog: where the popover takes no focus itself, a press on
    // words in it gives focus there, and in Safari so does one on a button
    if (isOutside(event) && !focused.contains(popover)) {
      onCancel(event)
    }
  }, options)
  document.addEventListener('pointerdown', (event) => {
    pressed = isOutside(event)
  }, options)
  // Once it is released, so a finger that scrolls the page does not count, nor the end of a selection
  document.addEventListener('pointerup', (event) => {
    if (pressed && isOutside(event) && event.pointerType !== 'touch') {
      onCancel(event)
    }
  }, options)
  // The click of a finger comes of this one, and after a scroll there is none to prevent
  document.addEventListener('touchend', (event) => {
    if (pressed && event.cancelable) {
      onCancel(event)
    }
  }, options)
  // A breakpoint that hides its anchor would leave it in a corner of the window
  addEventListener('resize', (event) => {
    if (getAnchor()?.checkVisibility() === false) {
      onCancel(event)
    }
  }, options)

  return () => controller.abort()
}
