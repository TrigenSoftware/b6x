import type {
  CancelEvent,
  PressEvent
} from '../../events.types.ts'
import {
  refuseEvent,
  requestClose
} from '../../events.ts'
import {
  isKeyboardUp,
  isTouch,
  opensOnFocus,
  rememberFocus,
  returnFocus
} from '../../focus.ts'
import {
  isHiding,
  startHiding,
  stopHiding
} from '../../motion.ts'
import {
  followPull,
  isTaken,
  watchPull
} from '../../touch.ts'

// The stylesheet of the component gives the first the value of the second while it locks the page
const SCROLLBAR = '--dialogSizeScrollbar'
const SCROLLBAR_MEASURED = '--dialogSizeScrollbarMeasured'
// Where the page under a dialog stands, and where the on-screen keyboard has moved it from there
let place: number | undefined
let keyboardPlace: number | undefined
// How a dialog that is asked to close now goes out, for its `data-hiding`
let way = ''
// Hears of each open dialog that what it stands in is hidden
let observer: ResizeObserver | undefined

function stay(dialog: HTMLDialogElement) {
  stopHiding(dialog)
  dialog.removeEventListener('click', refuseEvent, true)
}

function onScroll() {
  // A finger moves the page then too, whatever locks it
  if (isKeyboardUp()) {
    keyboardPlace = scrollY
  } else {
    place = scrollY
  }
}

// A breakpoint may hide what an open dialog stands in, such as a bar that only a phone has: a modal that nobody
// sees would keep the page out of reach
function onResize(entries: ResizeObserverEntry[]) {
  // The last one opened first: one inside another goes from the page with that, and would tell its owner nothing
  for (const { target } of entries.reverse()) {
    if ((target as HTMLDialogElement).open && !target.checkVisibility()) {
      requestClose(target)
    }
  }
}

// Safari on an iPhone moves the page for a field in a dialog that the keyboard would cover, and leaves
// it there. It goes back as the dialog starts to leave, still under the backdrop, and once more as it
// closes: Safari does not scroll a locked page zoomed in, as it is for a field with small words
function returnPage() {
  // Until the last of the dialogs leaves the keyboard may move it again
  if (document.querySelector('dialog:modal:not([data-hiding])')) {
    return
  }

  removeEventListener('scroll', onScroll)

  // Not where the application has scrolled it since
  if (scrollY === keyboardPlace) {
    scrollTo({
      top: place,
      behavior: 'instant'
    })
  }
}

/**
 * Show a modal dialog, or turn back one on its way out. The page stops scrolling under it by the
 * stylesheet of the component, which keeps the room of the scrollbar that goes, measured here.
 * @param dialog - The dialog to show.
 */
export function showDialog(dialog: HTMLDialogElement) {
  addEventListener('scroll', onScroll)
  // The browser closes a dialog on its own too: the page is back before the application hears of it
  dialog.addEventListener('close', returnPage, true)
  stay(dialog)

  if (dialog.open) {
    return
  }

  const root = document.documentElement
  const { offsetWidth } = root
  // By another dialog, which has measured it
  const locked = getComputedStyle(root).getPropertyValue(SCROLLBAR)
  let opener = document.activeElement as HTMLElement | null

  // As the dialog closes, the browser itself gives focus back to what has it now. The field that the
  // person was in would raise the on-screen keyboard again, so it lets go of focus first, to the dialog
  // around if there is one
  if (opensOnFocus(opener)) {
    opener!.blur()
    opener = opener!.closest('dialog')
    opener?.focus()
  }

  rememberFocus(dialog, opener)
  dialog.showModal()
  observer ??= new ResizeObserver(onResize)
  observer.observe(dialog)

  // One that comes back has its contents already, and the browser has put focus on the first of them
  if (isTouch()) {
    dialog.focus()
  }

  if (!locked) {
    place = scrollY

    // How much wider the page has become: not at all with a `scrollbar-gutter` of its own, which
    // `clientWidth` does not tell
    const width = root.offsetWidth - offsetWidth

    // A zero is not written: the browser would work out the styles of the whole page again
    root.style.setProperty(SCROLLBAR_MEASURED, width ? `${width}px` : '')
  }
}

/**
 * Close a dialog at once and give focus back to what had it: the browser gives it to the opener
 * alone, which may have gone.
 * @param dialog - The dialog to close.
 */
export function closeDialog(dialog: HTMLDialogElement) {
  // Or Firefox would keep it in memory for good, gone from the page
  observer?.unobserve(dialog)

  if (!dialog.open) {
    return
  }

  dialog.close()
  returnPage()
  stay(dialog)
  returnFocus(dialog)
}

/**
 * Send a dialog out: it stays open with `data-hiding` while the motion of that runs, and then closes.
 * After a pull the attribute is `pulled`, and by the stylesheet of the component the dialog goes on down.
 * On its way out it refuses a press, the second of a double one among them.
 * @param dialog - The dialog to hide.
 */
export function hideDialog(dialog: HTMLDialogElement) {
  if (dialog.open && !isHiding(dialog)) {
    dialog.addEventListener('click', refuseEvent, true)

    // The keyboard leaves with the dialog: for a field in focus Safari would move the page again
    if (isKeyboardUp()) {
      dialog.focus()
    }

    startHiding(dialog, way, () => closeDialog(dialog))
    returnPage()
  }
}

/**
 * Answer a `cancel`, the browser's word that the dialog is asked to close: by Escape, by the back
 * gesture, by a press on its backdrop or by a pull. It leaves, unless its owner prevents that.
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

  // After several Escapes in a row Chrome and Firefox let nobody prevent this one, and close next the dialog and those
  // under it that were opened with no press in between. By the standard they let go of a dialog that loses its `open`,
  // and take it up anew as that comes back. Then the one on top, where focus is, is asked as at any other time
  if (!event.cancelable) {
    dialog.open = false
    dialog.open = true

    if ((document.activeElement!.closest('dialog') ?? dialog) === dialog) {
      // Not at once: as it closes, it gives focus back to the next one, which is still to hear of the same Escape
      setTimeout(requestClose, 0, dialog)
    }

    return
  }

  if (refused || isHiding(dialog)) {
    event.preventDefault()
    return
  }

  handler?.(event)

  if (!event.defaultPrevented) {
    event.preventDefault()
    hideDialog(dialog)
  }
}

/**
 * Answer a `submit` in a dialog. One of a `<form method='dialog'>` closes it, and the browser would do that at once:
 * here it goes by its way out. What the button says is the `returnValue` of the dialog, as it is without this.
 * @param dialog - The dialog.
 * @param event - The event. One that a script has made may know of no button.
 */
export function submitDialog(
  dialog: HTMLDialogElement,
  event: Pick<SubmitEvent, 'target' | 'submitter' | 'preventDefault'>
) {
  const form = event.target as HTMLFormElement
  const submitter = event.submitter as HTMLButtonElement | null

  if ((submitter?.formMethod || form.method) === 'dialog' && form.closest('dialog') === dialog) {
    event.preventDefault()
    dialog.returnValue = submitter?.getAttribute('value') ?? dialog.returnValue
    hideDialog(dialog)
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

/**
 * Let a finger pull a dialog down, by anything in it that does not take the finger itself. Let go of
 * far down or with a flick, the dialog is asked to close. Out or back, it goes on from there by its
 * own motion, the pull being its `translate`. With the handle hidden it is not pulled.
 * @param handle - The handle, in the dialog: a finger on it always pulls.
 * @returns A function that stops it.
 */
export function watchHandle(handle: HTMLElement) {
  const dialog = handle.closest('dialog')!

  return watchPull(dialog, (target) => {
    if (isHiding(dialog) || !handle.checkVisibility() || (!handle.contains(target) && isTaken(dialog, target))) {
      return
    }

    return followPull(dialog, () => {
      way = 'pulled'
      requestClose(dialog)
      way = ''
    })
  })
}
