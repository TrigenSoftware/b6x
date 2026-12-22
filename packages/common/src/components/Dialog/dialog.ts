import type {
  CancelEvent,
  PressEvent
} from '../../events.types.ts'
import { refuseEvent } from '../../events.ts'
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
} from '../../hiding.ts'

// The stylesheet of the component gives the first the value of the second while it locks the page
const SCROLLBAR = '--dialogSizeScrollbar'
const SCROLLBAR_MEASURED = '--dialogSizeScrollbarMeasured'
// A finger that has gone down less is still a press, in pixels
const SLOP = 4
// Let go of further down than this part of its height, a dialog goes away
const FAR = 0.3
// The way of its last moment, in milliseconds, tells how fast it goes
const MOMENT = 80
// It would go on for so many such moments
const AHEAD = 4
// Where the page under a dialog stands, and where the on-screen keyboard has moved it from there
let place: number | undefined
let keyboardPlace: number | undefined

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

    startHiding(dialog, () => closeDialog(dialog))
    returnPage()
  }
}

/**
 * Ask a dialog to close, in the browser's own word for it, `cancel`.
 * @param dialog - The dialog.
 */
export function askDialog(dialog: HTMLDialogElement) {
  dialog.dispatchEvent(new Event('cancel', {
    cancelable: true
  }))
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
  if (document.activeElement !== dialog || isTouch()) {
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

// Whether a finger that goes down from an element is for something else than the dialog
function isTaken(dialog: HTMLDialogElement, target: Element) {
  const { isCollapsed, anchorNode } = getSelection()!

  if (
    // The page, which still goes up: it is zoomed in, or the on-screen keyboard has moved it
    visualViewport!.offsetTop >= 1
    // An end of a selection in the dialog, which Safari tells the page of too
    || (!isCollapsed && dialog.contains(anchorNode))
    // A dialog or a popover over this one, a slider, or the caret of a field
    || target.closest('dialog, [popover], [type=range], :read-write:focus') !== dialog
  ) {
    return true
  }

  for (let node = target; ; node = node.parentElement!) {
    // A list that still scrolls up, or a map: a move down there is not the browser's, as it is with
    // `auto`, `manipulation`, `pan-y` and `pan-down`
    if (node.scrollTop >= 1 || !/auto|manip|-y|down/.test(getComputedStyle(node).touchAction)) {
      return true
    }

    if (node === dialog) {
      return false
    }
  }
}

/**
 * Let a finger pull a dialog down, by anything in it that does not take the finger itself. Let go of
 * far down or with a flick, the dialog is asked to close. Out or back, it goes on from there by its
 * own motion, the pull being its `translate`. With the handle hidden it is not pulled.
 * @param handle - The handle, in the dialog: a finger on it always pulls.
 * @returns A function that stops it.
 */
export function watchPull(handle: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  const dialog = handle.closest('dialog')!
  const { style } = dialog
  // The finger that may pull
  let finger: Touch | undefined
  // How far down it has been and when
  let path: [offset: number, time: number][]
  // The inline styles from before the pull, while there is one
  let inline: [transition: string, translate: string, willChange: string] | undefined
  const release = () => {
    if (inline) {
      [style.transition, style.translate, style.willChange] = inline
    }

    finger = undefined
    inline = undefined
  }
  const onEnd = ({ timeStamp }: Event) => {
    if (inline) {
      const [offset] = path.at(-1)!
      const [from] = path.findLast(([, time]) => timeStamp - time >= MOMENT)!

      release()

      if (offset + (offset - from) * AHEAD > dialog.offsetHeight * FAR) {
        askDialog(dialog)
      }
    }
  }

  dialog.addEventListener('touchstart', ({ target, touches }) => {
    // A second finger lets go
    release()

    if (touches.length === 1) {
      finger = touches[0]
      // In its place since long ago: a flick may be over within a moment
      path = [[0, 0]]
      // The end comes to what is under the finger, also when that has gone from the dialog
      target!.addEventListener('touchend', onEnd, {
        signal
      })
      target!.addEventListener('touchcancel', release, {
        signal
      })
    }
  }, {
    passive: true,
    signal
  })
  dialog.addEventListener('touchmove', (event) => {
    if (!finger) {
      return
    }

    const { clientX, clientY } = event.touches[0]
    const down = clientY - finger.clientY

    if (!inline) {
      if (down < SLOP) {
        return
      }

      if (
        down <= Math.abs(clientX - finger.clientX)
        || !event.cancelable
        || event.defaultPrevented
        || isHiding(dialog)
        || !handle.checkVisibility()
        || (!handle.contains(event.target as Element) && isTaken(dialog, event.target as Element))
      ) {
        release()
        return
      }

      inline = [style.transition, style.translate, style.willChange]
      style.transition = 'none'
      // On a layer of its own it is moved, and not drawn again at each step
      style.willChange = 'translate'
    }

    const offset = Math.max(0, down)

    // Or the browser scrolls
    event.preventDefault()
    path.push([offset, event.timeStamp])
    style.translate = `0 ${offset}px`
  }, {
    passive: false,
    signal
  })

  return () => {
    release()
    controller.abort()
  }
}
