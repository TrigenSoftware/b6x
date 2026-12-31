import {
  type Attributes,
  component$,
  div,
  effect$
} from 'nanoviews'
import { unlessPrevented } from '@b6x/common'
import {
  pressToolbarKey,
  watchToolbar
} from '@b6x/common/components/Toolbar'

export type ToolbarProps = Omit<Attributes<'div'>, 'role' | 'tabIndex'>

/**
 * Controls in a row that belong together, such as those of an editor, or in a column with
 * `aria-orientation='vertical'`. Its links, buttons and checkboxes are one stop of Tab, the one that had
 * focus last, and the arrows go from one to the next and round, Home and End to the first and the last. What
 * takes the arrows itself, such as a field or a range, has a stop of its own. Give it a name, `aria-label` or
 * `aria-labelledby`.
 */
export const Toolbar = /* @__PURE__ */ component$(({
  ref,
  onKeyDown,
  ...props
}: ToolbarProps, children) => {
  let toolbar: HTMLElement

  effect$(() => watchToolbar(toolbar))

  return (
    div({
      ...props,
      ref: [
        (target) => {
          if (target) {
            toolbar = target
          }
        },
        ref
      ],
      onKeyDown: unlessPrevented(onKeyDown, pressToolbarKey),
      role: 'toolbar',
      // Firefox has a stop of Tab on what scrolls
      tabIndex: -1
    })(
      ...children
    )
  )
})
