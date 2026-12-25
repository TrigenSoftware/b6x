import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import { pressItemKey } from '../../items.ts'

/**
 * The id of a tab.
 * @param id - The id of the tabs.
 * @param value - The `value` of the tab.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getTabId(id: string, value: string) {
  // A space in it would make two ids of one where another element names it
  return `${id}-${encodeURIComponent(value)}`
}

/**
 * The id of the panel of a tab.
 * @param id - The id of the tabs.
 * @param value - The `value` of the tab.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getTabPanelId(id: string, value: string) {
  return `${getTabId(id, value)}-panel`
}

/**
 * Bring a tab that is cut at the edge of its row into sight whole. The stylesheet says how much is seen past
 * it, by `scroll-margin` of the tab, and how smooth that is, by `scroll-behavior` of the row.
 * @param tab - The tab, as it is pressed.
 */
export function scrollToTab(tab: EventTarget | null) {
  (tab as Element).scrollIntoView({
    block: 'nearest',
    inline: 'nearest'
  })
}

/**
 * Do what a key does in a list of tabs: the arrows go from tab to tab and round, Home and End go to the
 * first and the last, and the one they come to is pressed, as a radio is.
 * @param event - The `keydown` of the tab in focus.
 */
export function pressTabKey(event: KeyEvent & FocusingEvent) {
  const list = (event.target as Element).closest('[role=tablist]')!

  pressItemKey(event, list, [...list.querySelectorAll<HTMLElement>('[role=tab]:not(:disabled)')])?.click()
}
