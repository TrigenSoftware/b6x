import type {
  FocusingEvent,
  KeyEvent,
  RefusableEvent
} from './events.types.ts'

// What every browser says of a key that is for the input method
const COMPOSING_CODE = 229
// What is one whole for a press, whatever its press changes inside it, such as an icon
const PRESSED = 'a, button, label, summary, [role], [contenteditable]'
// How long after a press another one may be the second of the same double one, in ms
const DOUBLE_TIME = 500
// And how far from it, in px: a finger does not come down twice at one point
const DOUBLE_DISTANCE = 20

/**
 * Refuse an event: no default action, and no handler after this one hears of it. Called in the
 * capture phase, it keeps the event from the control's own handlers and from the bubbling ones of
 * its ancestors.
 * @param event - The event to refuse.
 */
export function refuseEvent(event: RefusableEvent) {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * Whether a key is a shortcut, one with Alt, Ctrl or Meta: with them an arrow goes back in the history,
 * and a letter is a command.
 * @param event - The event of the key.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isShortcut(event: KeyEvent) {
  return event.altKey || event.ctrlKey || event.metaKey
}

/**
 * Whether a key changes the value of a select or a date, or opens its picker, the list or the calendar:
 * one that moves along the options or steps a part of the date, clears it or presses it, whatever is held
 * with it, since browsers differ there, or a character, which finds an option by its first letters or is
 * typed into the date. With Ctrl, Alt or Meta a character is a shortcut.
 * @param event - The event of the key.
 * @returns Whether the control acts on it.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isPickerKey(event: KeyEvent) {
  return /^( |Arrow|Backspace|Delete|End|Enter|F4|Home|Page)/.test(event.key)
    || (event.key.length === 1 && !isShortcut(event))
}

/**
 * Whether a key is for the input method that a person types with, such as the Enter that takes a word of
 * Japanese: the page leaves it alone.
 * @param event - The `keydown`.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isComposing(event: Pick<KeyboardEvent, 'keyCode'>) {
  // oxlint-disable-next-line typescript/no-deprecated -- `isComposing` is false in Safari for the last key of a word
  return event.keyCode === COMPOSING_CODE
}

/**
 * Keep focus where it is when a button is pressed, for the `mousedown` of what holds the button. One
 * that acts on a field, such as Clear, then leaves the field in focus: it is not checked as if the
 * person had left it, and a phone keeps its keyboard. The button still takes its press, and focus
 * from the keyboard.
 * @param event - The `mousedown`, which is what gives focus, on a touch too.
 */
export function keepFocus(event: FocusingEvent) {
  if ((event.target as Element).closest('button')) {
    event.preventDefault()
  }
}

/**
 * Keep focus where it is when what holds a field is pressed around the field, for the `mousedown` of that:
 * on its padding, or on words that let a press through to it. The field in focus is then not checked as if
 * the person had left it, and a label still leads the press into its field.
 * @param event - The `mousedown`.
 */
export function keepFocusAround(event: FocusingEvent) {
  if (event.target === event.currentTarget) {
    event.preventDefault()
  }
}

/* @__NO_SIDE_EFFECTS__ */
function getPressed(element: Element | null) {
  return element?.closest(PRESSED) ?? element
}

/**
 * Refuse the second press of a double one where the first has brought something else under the pointer: a
 * dialog that closed, a page that changed, a row that went. It was meant for what stood there, so it presses
 * nothing, gives focus to nothing and zooms nothing. One on what still stands there counts, and so does a
 * press of the keyboard or of a script. For the whole application, called once as it starts.
 * @returns A function that stops it.
 */
export function guardSecondPress() {
  const controller = new AbortController()
  let pressed: Element | null
  let x: number
  let y: number
  let time: number
  let refused: boolean
  const onPress = (event: MouseEvent) => {
    // A script presses nothing by mistake, and a test may tell no place: all its presses are at one point
    if (!event.isTrusted) {
      return
    }

    const {
      type,
      detail,
      clientX,
      clientY,
      timeStamp
    } = event

    if (type === 'mousedown') {
      refused = timeStamp - time < DOUBLE_TIME
        && Math.hypot(clientX - x, clientY - y) < DOUBLE_DISTANCE
        // Not by what is pressed now: two buttons side by side are pressed as fast
        && getPressed(document.elementFromPoint(x, y)) !== pressed
      time = timeStamp

      if (!refused) {
        pressed = getPressed(event.target as Element)
        x = clientX
        y = clientY
      }
    }

    // A press of the keyboard counts none
    if (refused && detail) {
      refuseEvent(event)
    }
  }

  for (const type of ['mousedown', 'click', 'dblclick'] as const) {
    addEventListener(type, onPress, {
      capture: true,
      signal: controller.signal
    })
  }

  return () => controller.abort()
}
