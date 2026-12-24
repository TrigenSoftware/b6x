import {
  type ComponentPropsWithRef,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
  useSyncExternalStore
} from 'react'
import clsx from 'clsx'
import { watchTooltip } from '@b6x/common/components/Tooltip'
import styles from '@b6x/common/components/Tooltip/Tooltip.module.css'

export interface TooltipProps extends Omit<ComponentPropsWithRef<'div'>, 'popover'> {
  /**
   * The control that it is about.
   */
  anchor: RefObject<HTMLElement | null>
  /**
   * How long a mouse rests on the control before it shows, in milliseconds: 300 by default.
   */
  delay?: number
  /**
   * Set while it leaves, for its motion.
   */
  'data-hiding'?: never
}

// A ref tells of no change: React reads it again after each render
function subscribe() {
  return () => { /* Nothing to stop */ }
}

function getServerControl() {
  return null
}

/**
 * A few words over the page at a control, such as the name of a button with an icon alone. They come as a
 * mouse rests on the control, and at once as the keyboard moves focus to it. A press or any key hides them,
 * and Escape does it alone, leaving the dialog around open. A finger sees none, and assistive technologies
 * pass over them: the control has a name of its own. They stand under the control, in the middle of it, or
 * where there is room, and `position-area` puts them elsewhere. A browser that cannot place them by the
 * control, such as Safari 18, shows none.
 */
export function Tooltip({
  ref,
  className,
  anchor,
  delay,
  children,
  ...props
}: TooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null)
  // It is there after the first render, and may become another element, such as a link
  const control = useSyncExternalStore(subscribe, () => anchor.current, getServerControl)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => tooltipRef.current!, [])

  useEffect(() => {
    if (control) {
      return watchTooltip(tooltipRef.current!, control, delay)
    }
  }, [control, delay])

  return (
    <div
      className={clsx(styles.root, className)}
      aria-hidden
      {...props}
      ref={tooltipRef}
      popover='manual'
    >
      {children}
    </div>
  )
}
