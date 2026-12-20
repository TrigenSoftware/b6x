import type {
  CancelEvent,
  PressEvent
} from '../../events.types.ts'
import { refuseEvent } from '../../events.ts'

interface Opening {
  /** What had focus as the dialog opened */
  opener: Element | null
  /** The opening of the dialog that held it, if any */
  parent: Opening | undefined
}

// The stylesheet of the component gives the first the value of the second while it locks the page
const SCROLLBAR = '--dialogSizeScrollbar'
const SCROLLBAR_MEASURED = '--dialogSizeScrollbarMeasured'
let openings: WeakMap<Element, Opening> | undefined
// What runs as a dialog leaves
let leavings: WeakMap<HTMLDialogElement, Animation[]> | undefined

function isHiding(dialog: HTMLDialogElement) {
  return 'hiding' in dialog.dataset
}

function stay(dialog: HTMLDialogElement) {
  leavings?.delete(dialog)
  delete dialog.dataset.hiding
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
  const opener = document.activeElement
  const parent = opener?.closest('dialog')

  openings ??= new WeakMap()
  openings.set(dialog, {
    opener,
    parent: parent ? openings.get(parent) : undefined
  })
  dialog.showModal()

  if (!locked) {
    // How much wider the page has become: not at all with a `scrollbar-gutter` of its own, which
    // `clientWidth` does not tell
    root.style.setProperty(SCROLLBAR_MEASURED, `${root.offsetWidth - offsetWidth}px`)
  }
}

/**
 * Close a dialog at once and give focus back to what had it. The browser gives it to the opener
 * alone, and an opener may have gone with a dialog of its own: focus goes to what opened that one.
 * @param dialog - The dialog to close.
 */
export function closeDialog(dialog: HTMLDialogElement) {
  if (!dialog.open) {
    return
  }

  dialog.close()
  stay(dialog)

  let opening = openings?.get(dialog)

  while (opening) {
    const {
      opener,
      parent
    } = opening

    if (opener instanceof HTMLElement) {
      opener.focus({
        preventScroll: true
      })
    }

    // What is in the closed dialog still counts as focused for a moment
    opening = document.activeElement === opener && !dialog.contains(opener) ? undefined : parent
  }
}

/**
 * Send a dialog out: it stays open with `data-hiding`, and closes once the transitions and the
 * animations that the attribute starts have run, its backdrop's and its contents' too. With none it
 * closes at once. Closed first, it would be gone before they run: only Chrome keeps a closed dialog
 * over the page. On its way out it refuses a press, the second of a double one among them.
 * @param dialog - The dialog to hide.
 */
export function hideDialog(dialog: HTMLDialogElement) {
  if (!dialog.open || isHiding(dialog)) {
    return
  }

  const options = {
    subtree: true
  }
  const running = dialog.getAnimations(options)

  dialog.dataset.hiding = ''
  dialog.addEventListener('click', refuseEvent, true)

  // What ran before, such as a spinner, may never end
  const leaving = dialog.getAnimations(options).filter(animation => !running.includes(animation))

  if (!leaving.length) {
    closeDialog(dialog)
    return
  }

  leavings ??= new WeakMap()
  leavings.set(dialog, leaving)
  void Promise.allSettled(leaving.map(({ finished }) => finished)).then(() => {
    // Not one that has turned back since
    if (leavings!.get(dialog) === leaving) {
      closeDialog(dialog)
    }
  })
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
 * Give focus to the first control of a dialog whose contents came after it was shown, as the browser
 * does when they are there before, unless they have taken it themselves.
 * @param dialog - The open dialog.
 */
export function focusDialog(dialog: HTMLDialogElement) {
  if (document.activeElement !== dialog) {
    return
  }

  for (const element of dialog.querySelectorAll<HTMLElement>('*')) {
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
