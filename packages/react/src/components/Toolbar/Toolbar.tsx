import {
  type ComponentPropsWithRef,
  useEffect
} from 'react'
import { unlessPrevented } from '@b6x/common'
import {
  pressToolbarKey,
  watchToolbar
} from '@b6x/common/components/Toolbar'
import { useSharedRef } from '../../shared/hooks.ts'

export type ToolbarProps = Omit<ComponentPropsWithRef<'div'>, 'role' | 'tabIndex'>

/**
 * Controls in a row that belong together, such as those of an editor, or in a column with
 * `aria-orientation='vertical'`. Its links, buttons and checkboxes are one stop of Tab, the one that had
 * focus last, and the arrows go from one to the next and round, Home and End to the first and the last. What
 * takes the arrows itself, such as a field or a range, has a stop of its own. Give it a name, `aria-label` or
 * `aria-labelledby`.
 */
export function Toolbar({
  ref,
  onKeyDown,
  children,
  ...props
}: ToolbarProps) {
  const toolbarRef = useSharedRef(ref)

  useEffect(() => watchToolbar(toolbarRef.current!), [toolbarRef])

  return (
    <div
      {...props}
      ref={toolbarRef}
      onKeyDown={unlessPrevented(onKeyDown, pressToolbarKey)}
      role='toolbar'
      // Firefox has a stop of Tab on what scrolls
      tabIndex={-1}
    >
      {children}
    </div>
  )
}
