import {
  type ComponentPropsWithRef,
  useEffect,
  useImperativeHandle,
  useRef
} from 'react'
import {
  pressToolbarKey,
  watchToolbar
} from '@b6x/common/components/Toolbar'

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
  const toolbarRef = useRef<HTMLDivElement>(null)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => toolbarRef.current!, [])

  useEffect(() => watchToolbar(toolbarRef.current!), [])

  return (
    <div
      {...props}
      ref={toolbarRef}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        pressToolbarKey(event)
      }}
      role='toolbar'
      // Firefox has a stop of Tab on what scrolls
      tabIndex={-1}
    >
      {children}
    </div>
  )
}
