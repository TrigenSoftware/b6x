import {
  keepFocus,
  refuseEvent
} from '../../events.ts'
import {
  isTouch,
  opensOnFocus,
  rememberFocus,
  returnFocus
} from '../../focus.ts'
import {
  isHiding,
  startHiding
} from '../../motion.ts'
import {
  followPull,
  isSelected,
  watchPull
} from '../../touch.ts'

// How often a toast looks at whether it has been seen for long enough, in milliseconds
const LOOK_TIME = 100

/**
 * Where a toast goes as it leaves: aside after a finger that has pulled it, or its own way.
 */
export type ToastWay = '' | 'left' | 'right'

function onFocusIn({ currentTarget, relatedTarget }: FocusEvent) {
  const toaster = currentTarget as HTMLElement
  const from = relatedTarget as HTMLElement | null

  // It comes back from nowhere with the window
  if (from && !toaster.contains(from)) {
    // Not a field under a finger, which would raise the on-screen keyboard again
    rememberFocus(toaster, opensOnFocus(from) ? null : from)
  }
}

/**
 * Show the place of the toasts over the page, for as long as it is there. A press on a button in it leaves
 * focus where it was, such as in a field.
 * @param toaster - The place, a `manual` popover.
 */
export function showToaster(toaster: HTMLElement) {
  toaster.showPopover()
  toaster.addEventListener('mousedown', keepFocus)
  toaster.addEventListener('focusin', onFocusIn)
}

/**
 * Hand focus on as a toast goes, when it is in it: to the next toast, or to the one before it, and from the
 * last one back to where it came from.
 * @param toast - The toast.
 */
export function leaveToast(toast: HTMLElement) {
  if (toast.contains(document.activeElement)) {
    const toaster = toast.parentElement!
    const staying = ([...toaster.children] as HTMLElement[]).filter(other => !isHiding(other))
    const index = staying.indexOf(toast)
    const neighbor = staying[index + 1] ?? staying[index - 1]

    if (neighbor) {
      neighbor.focus()
    } else {
      returnFocus(toaster)
    }
  }
}

/**
 * Send a toast away: it stays in its place with `data-hiding` while the motion of that runs.
 * @param toast - The toast.
 * @param way - Where it goes.
 * @param onHidden - Called once it may be taken out of the page. Not called if that is done already.
 */
export function hideToast(toast: HTMLElement, way: ToastWay, onHidden: () => void) {
  if (isHiding(toast)) {
    return
  }

  leaveToast(toast)
  // Its buttons have done their work: the second press of a double one is for nothing
  toast.addEventListener('click', refuseEvent, true)
  startHiding(toast, way, () => {
    if (toast.isConnected) {
      onHidden()
    }
  })
}

/**
 * Hear when a toast is to leave: once its time is out, or as a finger pulls it aside. The time starts anew
 * after a mouse or focus has been in any of the toasts, after the page has been out of sight, as the words
 * of the toast change, and as a finger begins to pull it.
 * @param toast - The toast.
 * @param onHide - Called with where it goes.
 * @param duration - How long it stays, in milliseconds. Left out, until something else sends it away.
 * @returns A function that stops it.
 */
export function watchToast(toast: HTMLElement, onHide: (way: ToastWay) => void, duration = Infinity) {
  let left = duration
  let timer: ReturnType<typeof setInterval> | undefined

  if (duration < Infinity) {
    let words = toast.textContent

    timer = setInterval(() => {
      // Not by the events of a mouse and of focus: they do not come from a toast that has gone from under
      // them. A finger leaves `:hover` where it has pressed
      if (
        toast.textContent !== words
        || document.hidden
        || toast.parentElement!.matches(isTouch() ? ':focus-within' : ':hover, :focus-within')
      ) {
        words = toast.textContent
        left = duration
      } else {
        left -= LOOK_TIME
      }

      if (left <= 0) {
        onHide('')
      }
    }, LOOK_TIME)
  }

  const stop = watchPull(toast, () => {
    if (!isHiding(toast) && !isSelected(toast)) {
      left = duration

      return followPull(toast, way => onHide(way < 0 ? 'left' : 'right'), true)
    }
  }, true)

  return () => {
    clearInterval(timer)
    stop()
  }
}
