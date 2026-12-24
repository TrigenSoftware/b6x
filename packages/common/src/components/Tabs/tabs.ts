import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import { isShortcut } from '../../events.ts'
import { getItemByKey } from '../../items.ts'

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

/* @__NO_SIDE_EFFECTS__ */
function getArrows(list: Element) {
  if (list.ariaOrientation === 'vertical') {
    return ['ArrowUp', 'ArrowDown']
  }

  return list.matches(':dir(rtl)') ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight']
}

/**
 * Do what a key does in a list of tabs: the arrows go from tab to tab and round, Home and End go to the
 * first and the last, and the one they come to is pressed, as a radio is. In a column those are the arrows
 * up and down, and in a row the ones to the sides: the page still scrolls by the others.
 * @param event - The `keydown` of the tab in focus.
 */
export function pressTabKey(event: KeyEvent & FocusingEvent) {
  const target = event.target as HTMLElement
  const list = target.closest('[role=tablist]')!
  const tabs = [...list.querySelectorAll<HTMLElement>('[role=tab]:not(:disabled)')]
  const tab = getItemByKey(tabs, target, event.key, getArrows(list))

  // Pressed between its tabs, the list has focus itself, and scrolls by the arrows
  if (tab && target !== list && !event.defaultPrevented && !isShortcut(event)) {
    event.preventDefault()
    tab.focus()
    tab.click()
  }
}
