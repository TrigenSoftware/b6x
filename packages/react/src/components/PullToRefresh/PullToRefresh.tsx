import {
  type ComponentPropsWithRef,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import { watchPullToRefresh } from '@b6x/common/components/PullToRefresh'
import styles from '@b6x/common/components/PullToRefresh/PullToRefresh.module.css'

export interface PullToRefreshProps extends ComponentPropsWithRef<'div'> {
  /**
   * What the pull has asked for is on its way: until that has come it stays where letting go refreshes, and
   * the page is not pulled again.
   */
  refreshing?: boolean
  /**
   * Set while a finger pulls the page, with `far` once letting go refreshes.
   */
  'data-pulling'?: never
  /**
   * Set while `refreshing`, for its look.
   */
  'data-refreshing'?: never
  /**
   * The finger was let go of far enough down.
   */
  onRefresh(): void
}

/**
 * Where the page shows that a finger pulls it down from its very top, by anything that does not take
 * the finger itself, as a list that still scrolls up does. The application draws it: while the finger
 * is down it has `data-pulling`, and `--pullToRefreshProgress` goes from 0 to 1, where letting go
 * refreshes, and on, ever slower. Both go as the finger does, but while it is `refreshing` the progress
 * stays at 1. While it is in the page, the browser's own pull, which loads the document anew, is off, and
 * while it is hidden, the page is not pulled. Not everyone can drag: give the page a button that refreshes
 * it too.
 */
export function PullToRefresh({
  ref,
  className,
  refreshing,
  onRefresh,
  children,
  ...props
}: PullToRefreshProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const onRefreshCallback = useEffectEvent(onRefresh)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => {
    if (!refreshing) {
      return watchPullToRefresh(rootRef.current!, onRefreshCallback)
    }
  }, [refreshing])

  return (
    <div
      className={clsx(styles.root, className)}
      aria-hidden
      {...props}
      ref={rootRef}
      data-refreshing={refreshing ? '' : undefined}
    >
      {children}
    </div>
  )
}
