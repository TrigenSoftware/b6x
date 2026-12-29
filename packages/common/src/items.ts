import type {
  FocusingEvent,
  KeyEvent
} from './events.types.ts'
import { isShortcut } from './events.ts'

/**
 * The item after another one, and after the last the first, as by an arrow.
 * @param items - The items.
 * @param item - The one to go from. From none of them it goes to the first.
 * @returns The item, unless there is none at all.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getNextItem<T>(items: T[], item: T | null): T | undefined {
  return items[(items.indexOf(item!) + 1) % items.length]
}

/**
 * The item before another one, and before the first the last, as by an arrow.
 * @param items - The items.
 * @param item - The one to go from. From none of them it goes to the last.
 * @returns The item, unless there is none at all.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getPreviousItem<T>(items: T[], item: T | null) {
  return items.at(Math.max(items.indexOf(item!), 0) - 1)
}

/**
 * The item that a key goes to: an arrow to the one before or after, Home to the first and End to the last.
 * @param items - The items.
 * @param item - The one to go from.
 * @param key - The key.
 * @param arrows - The arrows that go back and on.
 * @returns The item, unless the key goes to none.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getItemByKey<T>(items: T[], item: T | null, key: string, [back, on]: string[]) {
  const moves: Record<string, T | undefined> = {
    [back]: getPreviousItem(items, item),
    [on]: getNextItem(items, item),
    Home: items[0],
    End: items.at(-1)
  }

  return moves[key]
}

/**
 * The arrows that go back and on along an element: to its sides, as the text runs, or up and down with
 * `aria-orientation="vertical"`.
 * @param element - The element.
 * @returns The keys.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getArrows(element: Element) {
  if (element.ariaOrientation === 'vertical') {
    return ['ArrowUp', 'ArrowDown']
  }

  return element.matches(':dir(rtl)') ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight']
}

/**
 * Do what a key does in a row of items: the arrows give focus to the next one and round, Home and End to
 * the first and the last. In a column those are the arrows up and down, and in a row the ones to the sides:
 * the page still scrolls by the others.
 * @param event - The `keydown` of the item in focus.
 * @param list - What holds them, a column with `aria-orientation="vertical"`.
 * @param items - The items.
 * @returns The item that has focus now, unless the key gives it to none.
 */
export function pressItemKey(event: KeyEvent & FocusingEvent, list: Element, items: HTMLElement[]) {
  const target = event.target as HTMLElement
  const item = getItemByKey(items, target, event.key, getArrows(list))

  // Pressed between its items, the list has focus itself, and scrolls by the arrows
  if (item && items.includes(target) && !event.defaultPrevented && !isShortcut(event)) {
    event.preventDefault()
    // With its ring: after a press by a mouse Safari draws none by itself before 27
    item.focus({
      focusVisible: true
    })

    return item
  }
}
