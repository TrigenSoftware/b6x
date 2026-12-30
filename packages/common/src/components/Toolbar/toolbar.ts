import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import {
  isUsable,
  watchLostFocus
} from '../../focus.ts'
import { pressItemKey } from '../../items.ts'

// Not what takes the arrows itself, such as a field or a range: that has a stop of Tab of its own
const TOOLS = 'a[href], button, [type=checkbox], [type=file]'

/* @__NO_SIDE_EFFECTS__ */
function getTools(toolbar: Element) {
  return [...toolbar.querySelectorAll<HTMLElement>(TOOLS)].filter(
    // What a tool opens over the page stands in the toolbar too, as a menu does beside its button
    tool => tool.closest('dialog, [popover], [role=tablist], [role=toolbar]') === toolbar && isUsable(tool)
  )
}

/**
 * Do what a key does in a toolbar: the arrows go from tool to tool and round, Home and End go to the first
 * and the last. They pass over what takes the arrows itself, and there they are its own.
 * @param event - The `keydown` of the tool in focus.
 */
export function pressToolbarKey(event: KeyEvent & FocusingEvent) {
  const toolbar = (event.target as Element).closest('[role=toolbar]')!

  pressItemKey(event, toolbar, getTools(toolbar))
}

/**
 * Make one stop of Tab of all the tools of a toolbar: the one that had focus last, and before that the first.
 * As the tool in focus goes or is disabled, such as by its own press, focus goes to the one in its place.
 * The native `focusgroup` makes such a stop too, and only Chrome has it, since 150.
 * @param toolbar - The toolbar.
 * @returns A function that stops it.
 */
export function watchToolbar(toolbar: HTMLElement) {
  const controller = new AbortController()
  // The tool that had focus last, and those that stood before it
  let last: HTMLElement | undefined
  let before: HTMLElement[] = []
  // In place of it is the one after those that are left of them. Its number would tell of another one as the
  // same press brings a tool before it, such as "Undo"
  const getStop = (tools: HTMLElement[]) => (
    tools.includes(last!)
      ? last
      : tools[tools.findLastIndex(tool => before.includes(tool)) + 1 || before.length] ?? tools.at(-1)
  )
  const unwatch = watchLostFocus(toolbar, (focused) => {
    const tools = getTools(toolbar)
    const index = tools.indexOf(focused)

    if (index >= 0) {
      last = focused
      before = tools.slice(0, index)
    }
  }, options => getStop(getTools(toolbar))?.focus(options))

  // Only now, wherever it is pressed: since the last one tools may have come, gone or been hidden by the
  // width of the window
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Tab') {
      const tools = getTools(toolbar)
      const stop = getStop(tools)

      for (const tool of tools) {
        tool.tabIndex = tool === stop ? 0 : -1
      }
    }
  }, {
    capture: true,
    signal: controller.signal
  })

  return () => {
    controller.abort()
    unwatch()
  }
}
