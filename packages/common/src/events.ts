import type {
  FocusingEvent,
  KeyEvent,
  RefusableEvent
} from './events.types.ts'

// What every browser says of a key that is for the input method
const COMPOSING_CODE = 229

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
