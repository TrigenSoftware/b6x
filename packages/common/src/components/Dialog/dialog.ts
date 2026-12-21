import type {
  CancelEvent,
  PressEvent
} from '../../events.types.ts'
import { refuseEvent } from '../../events.ts'
import {
  rememberFocus,
  returnFocus
} from '../../focus.ts'
import {
  isHiding,
  startHiding,
  stopHiding
} from '../../hiding.ts'

// The stylesheet of the component gives the first the value of the second while it locks the page
const SCROLLBAR = '--dialogSizeScrollbar'
const SCROLLBAR_MEASURED = '--dialogSizeScrollbarMeasured'

function stay(dialog: HTMLDialogElement) {
  stopHiding(dialog)
  dialog.removeEventListener('click', refuseEvent, true)
}

/**
 * Show a modal dialog, or turn back one on its way out. The page stops scrolling under it by the
 * stylesheet of the component, which keeps the room of the scrollbar that goes, measured here.
 * @param dialog - The dialog to show.
 */
export function showDialog(dialog: HTMLDialogElement) {
  stay(dialog)

  if (dialog.open) {
    return
  }

  const root = document.documentElement
  const { offsetWidth } = root
  // By another dialog, which has measured it
  const locked = getComputedStyle(root).getPropertyValue(SCROLLBAR)

  rememberFocus(dialog)
  dialog.showModal()

  if (!locked) {
    // How much wider the page has become: not at all with a `scrollbar-gutter` of its own, which
    // `clientWidth` does not tell
    root.style.setProperty(SCROLLBAR_MEASURED, `${root.offsetWidth - offsetWidth}px`)
  }
}

/**
 * Close a dialog at once and give focus back to what had it: the browser gives it to the opener
 * alone, which may have gone.
 * @param dialog - The dialog to close.
 */
export function closeDialog(dialog: HTMLDialogElement) {
  if (!dialog.open) {
    return
  }

  dialog.close()
  stay(dialog)
  returnFocus(dialog)
}

/**
 * Send a dialog out: it stays open with `data-hiding` while the motion of that runs, and then closes.
 * On its way out it refuses a press, the second of a double one among them.
 * @param dialog - The dialog to hide.
 */
export function hideDialog(dialog: HTMLDialogElement) {
  if (dialog.open && !isHiding(dialog)) {
    dialog.addEventListener('click', refuseEvent, true)
    startHiding(dialog, () => closeDialog(dialog))
  }
}

/**
 * Answer a `cancel`, the browser's word that the dialog is asked to close: by Escape, by the back
 * gesture or by a press on its backdrop. It leaves, unless its owner prevents that.
 * @param dialog - The dialog.
 * @param event - The event.
 * @param refused - Whether the dialog does not close by itself.
 * @param handler - The consumer's own handler.
 */
export function cancelDialog<E extends CancelEvent>(
  dialog: HTMLDialogElement,
  event: E,
  refused: boolean,
  handler: ((event: E) => void) | undefined
) {
  // A file input in the dialog has a `cancel` of its own, and it bubbles
  if (event.target !== dialog) {
    return
  }

  if (refused || isHiding(dialog)) {
    event.preventDefault()
    return
  }

  handler?.(event)

  // One that cannot be prevented is closed by the browser, as by a second Escape in a row in Chrome
  if (event.cancelable && !event.defaultPrevented) {
    event.preventDefault()
    hideDialog(dialog)
  }
}

/**
 * Start focus in a dialog whose contents came after it was shown: on its first control, unless they
 * have taken it themselves. While what it starts with is on its way, `aria-busy`, focus waits for
 * that on the dialog, and goes to nothing below it. Under a finger it stays on the dialog: a field
 * would raise the on-screen keyboard over it.
 * @param dialog - The open dialog.
 */
export function focusDialog(dialog: HTMLDialogElement) {
  if (document.activeElement !== dialog || matchMedia('(pointer: coarse)').matches) {
    return
  }

  // All but a radio that is no Tab stop, as another one of its group is checked
  for (const element of dialog.querySelectorAll<HTMLElement>(':not([type=radio]:not(:checked, :indeterminate))')) {
    if (element.ariaBusy === 'true') {
      // At each change it looks again: another busy part may have come instead
      const observer = new MutationObserver(() => {
        observer.disconnect()
        focusDialog(dialog)
      })

      observer.observe(dialog, {
        attributeFilter: ['aria-busy'],
        childList: true,
        subtree: true
      })
      return
    }

    if (element.tabIndex >= 0) {
      element.focus()

      // One that is disabled or hidden does not take it
      if (document.activeElement === element) {
        return
      }
    }
  }
}

/**
 * Whether a press lands on the backdrop: the browser gives it to the dialog itself, outside its box.
 * @param dialog - The dialog.
 * @param event - The event of the press.
 * @returns Whether it is outside the dialog.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isOnBackdrop(dialog: HTMLDialogElement, {
  target,
  clientX,
  clientY
}: PressEvent) {
  if (target !== dialog) {
    return false
  }

  const {
    top,
    right,
    bottom,
    left
  } = dialog.getBoundingClientRect()

  return clientX < left || clientX > right || clientY < top || clientY > bottom
}
