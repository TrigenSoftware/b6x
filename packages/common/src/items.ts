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
 * Give focus to the first of items that takes it: one that is disabled or hidden does not.
 * @param items - The items.
 * @param options - Those of `focus()`.
 * @returns The item, unless none takes it.
 */
export function focusFirst(items: HTMLElement[], options?: FocusOptions) {
  return items.find((item) => {
    item.focus(options)

    return document.activeElement === item
  })
}

/**
 * Give focus to the item that a key goes to: an arrow to the one before or after and round, Home to the first and
 * End to the last. One that does not take it is passed over.
 * @param items - The items.
 * @param item - The one to go from. From none of them it is the first or the last.
 * @param key - The key.
 * @param arrows - The arrows that go back and on.
 * @returns The item that has focus now, unless the key gives it to none.
 */
export function focusByKey(items: HTMLElement[], item: HTMLElement, key: string, [back, on]: string[]) {
  const index = items.indexOf(item)
  const others = [...items.slice(index + 1), ...items.slice(0, Math.max(index, 0))]
  const moves: Record<string, HTMLElement[] | undefined> = {
    [back]: others.toReversed(),
    [on]: others,
    Home: items,
    End: items.toReversed()
  }

  // With its ring: after a press by a mouse Safari draws none by itself before 27
  return focusFirst(moves[key] ?? [], {
    focusVisible: true
  })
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

  // Pressed between its items, the list has focus itself, and scrolls by the arrows
  if (items.includes(target) && !event.defaultPrevented && !isShortcut(event)) {
    const item = focusByKey(items, target, event.key, getArrows(list))

    if (item) {
      event.preventDefault()
    }

    return item
  }
}
