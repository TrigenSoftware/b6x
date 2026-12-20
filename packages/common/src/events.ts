import type {
  KeyEvent,
  RefusableEvent
} from './events.types.ts'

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
 * Whether a key changes the value of a closed select or opens its list: one that moves along the
 * options or presses it, whatever is held with it, since browsers differ there, or a character,
 * which finds an option by its first letters. With Ctrl, Alt or Meta a character is a shortcut.
 * @param event - The event of the key.
 * @returns Whether the select acts on it.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isSelectKey({
  key,
  altKey,
  ctrlKey,
  metaKey
}: KeyEvent) {
  return /^( |Arrow|End|Enter|F4|Home|Page)/.test(key)
    || (key.length === 1 && !altKey && !ctrlKey && !metaKey)
}
