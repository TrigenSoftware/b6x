import {
  type ComponentPropsWithRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import { watchPullToRefresh } from '@b6x/common/components/PullToRefresh'
import styles from '@b6x/common/components/PullToRefresh/PullToRefresh.module.css'

export interface PullToRefreshProps extends ComponentPropsWithRef<'div'> {
  /**
   * Set while a finger pulls the page, with `far` once letting go refreshes.
   */
  'data-pulling'?: never
  /**
   * The finger was let go of far enough down.
   */
  onRefresh(): void
}

/**
 * Where the page shows that a finger pulls it down from its very top, by anything that does not take
 * the finger itself, as a list that still scrolls up does. The application draws it: while the finger
 * is down it has `data-pulling`, and `--pullToRefreshProgress` goes from 0 to 1, where letting go
 * refreshes, and on, ever slower. Both go as the finger does, whatever the refresh takes. While it is in
 * the page, the browser's own pull, which loads the document anew, is off, and while it is hidden, the
 * page is not pulled. Not everyone can drag: give the page a button that refreshes it too.
 */
export function PullToRefresh({
  ref,
  className,
  onRefresh,
  children,
  ...props
}: PullToRefreshProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const onRefreshRef = useRef(onRefresh)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  useLayoutEffect(() => {
    onRefreshRef.current = onRefresh
  })

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => watchPullToRefresh(rootRef.current!, () => onRefreshRef.current()), [])

  return (
    <div
      className={clsx(styles.root, className)}
      aria-hidden
      {...props}
      ref={rootRef}
    >
      {children}
    </div>
  )
}
