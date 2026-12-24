import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import { isShortcut } from '../../events.ts'
import { getItemByKey } from '../../items.ts'

/**
 * The item that focus starts on as a menu opens: the first one, or by the arrow up the last.
 */
export type MenuStart = 'first' | 'last'

const ARROWS = ['ArrowUp', 'ArrowDown']
const STARTS: Record<string, MenuStart | undefined> = {
  ArrowDown: 'first',
  ArrowUp: 'last'
}

/* @__NO_SIDE_EFFECTS__ */
function getItems(menu: Element) {
  // A disabled one takes no focus
  return [...menu.querySelectorAll<HTMLElement>('[role^=menuitem]:not(:disabled)')]
}

/**
 * The id of the list of a menu.
 * @param id - The id of its button.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getMenuId(id: string) {
  return `${id}-menu`
}

/**
 * Open a menu by an arrow on its button.
 * @param event - The `keydown` of the button.
 * @param onOpen - Opens it.
 */
export function pressMenuTriggerKey(event: KeyEvent & FocusingEvent, onOpen: (start: MenuStart) => void) {
  const start = STARTS[event.key]

  // A busy button refuses it as it does a press
  if (start && !event.defaultPrevented && !isShortcut(event) && (event.target as Element).ariaDisabled !== 'true') {
    event.preventDefault()
    onOpen(start)
  }
}

/**
 * Give focus to the item that a menu starts on. One of choices alone, such as a role or a language,
 * starts on the chosen one, as a select does.
 * @param id - The id of its button.
 * @param start - Which one it is.
 */
export function focusMenu(id: string, start: MenuStart) {
  const menu = document.getElementById(getMenuId(id))!
  const items = getItems(menu)
  const chosen = items.every(item => item.role === 'menuitemradio')
    && items.find(item => item.ariaChecked === 'true')
  const item = start === 'last' ? items.at(-1) : chosen || items[0]

  // With no items yet, as while they load, it hears the keys itself
  ;(item ?? menu).focus()
}

/**
 * Do what a key does in a menu: the arrows go through its items and round, Home and End go to the first
 * and the last, Space presses a link as it does a button, and Tab closes it.
 * @param event - The `keydown` of the item in focus, or of the menu itself.
 * @param onClose - Closes the menu. Focus is back on its button by the time Tab goes on from there.
 */
export function pressMenuKey(event: KeyEvent & FocusingEvent, onClose: () => void) {
  const { key } = event
  const target = event.target as HTMLElement

  if (event.defaultPrevented || isShortcut(event)) {
    return
  }

  if (key === 'Tab') {
    onClose()
  } else if (key === ' ' && target.matches('a')) {
    // Or it scrolls the page
    event.preventDefault()
    target.click()
  } else if (/^(Arrow|Home|End)/.test(key)) {
    // The arrows to the sides too: they are not for what is under the menu
    event.preventDefault()
    getItemByKey(getItems(target.closest('[role=menu]')!), target, key, ARROWS)?.focus()
  }
}
