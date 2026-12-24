import type {
  KeyEvent,
  RefusableEvent
} from '../../events.types.ts'
import { isShortcut } from '../../events.ts'

const WEEK = 7
// The days an arrow moves the day by, as in a calendar whose weeks go from left to right
const STEPS: Record<string, number | undefined> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -WEEK,
  ArrowDown: WEEK
}
// The field whose calendar is open, for a browser that cannot say, Safari up to 26
let openedField: HTMLInputElement | undefined

function onCalendarClose() {
  openedField = undefined
}

function isCalendarOpen(field: HTMLInputElement) {
  return CSS.supports('selector(:open)') ? field.matches(':open') : field === openedField
}

/**
 * Open the calendar of a field, that of the browser or the phone.
 * @param field - The field of a date, just pressed.
 */
export function openCalendar(field: HTMLInputElement) {
  const options = {
    once: true
  }

  openedField = field
  // A day chosen in it closes it, and so does focus that goes
  field.addEventListener('input', onCalendarClose, options)
  field.addEventListener('blur', onCalendarClose, options)

  try {
    field.showPicker()
  } catch { /* Safari 27 has opened it at the press itself, and refuses a second one for the same press */ }
}

// Safari leaves it open under the keys that come to the field, and closes it as focus goes. Firefox may
// keep it through that, and closes it at Escape itself
function closeCalendar(field: HTMLInputElement) {
  if (!isCalendarOpen(field)) {
    return false
  }

  field.blur()
  field.focus()

  return !isCalendarOpen(field)
}

// As an edit of the browser's own does, and never past its first or its last day
function moveDay(field: HTMLInputElement, days: number) {
  if (days > 0) {
    field.stepUp(days)
  } else {
    field.stepDown(-days)
  }

  for (const type of ['input', 'change']) {
    field.dispatchEvent(new Event(type, {
      bubbles: true
    }))
  }
}

/**
 * Do what a key does to a day whose field is out of sight: Enter, or Alt and the arrow down, opens the
 * calendar, Escape closes it alone, and an arrow moves the day, by one or by a week. Space is the
 * browser's: opened by it, the calendar of Safari takes the keys itself.
 * @param field - The field.
 * @param event - Its `keydown`.
 */
export function pressDateKey(field: HTMLInputElement, event: KeyEvent & RefusableEvent) {
  const { key } = event
  const days = STEPS[key]
  const isUpright = key === 'ArrowUp' || key === 'ArrowDown'
  const isHeld = isShortcut(event)

  if (event.defaultPrevented) {
    return
  }

  if (key === 'Escape') {
    if (closeCalendar(field)) {
      // Or the dialog around would close with it
      event.preventDefault()
    }
  } else if (key === 'Enter' || (key === 'ArrowDown' && event.altKey) || (days && !isHeld && !field.value)) {
    // Enter would submit the form, and an arrow would step a part that nobody sees
    event.preventDefault()
    openCalendar(field)
  } else if (days && !isHeld) {
    event.preventDefault()
    closeCalendar(field)
    moveDay(field, !isUpright && field.matches(':dir(rtl)') ? -days : days)
  } else if (isUpright) {
    event.preventDefault()
  }
}
