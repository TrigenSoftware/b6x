import {
  type ComponentPropsWithRef,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef
} from 'react'
import {
  watchEnd,
  watchFocus
} from '@b6x/common/components/InfiniteScroll'

export interface InfiniteScrollProps extends ComponentPropsWithRef<'div'> {
  /**
   * The next page is on its way: it asks for none until that has come.
   */
  loading: boolean
  /**
   * It asks for none by itself, as after a failure: only what is in it does, such as a button.
   */
  paused?: boolean
  /**
   * How near the end comes before it asks, in heights of the window: 0.5 by default, so that at the pace
   * of reading the page is there before the end is seen.
   */
  ahead?: number
  /**
   * The end is near, and there is no page on its way: load the next one.
   */
  onLoadMore(): void
}

/**
 * The end of a list that comes a page at a time: it asks for the next one as it comes near, once for each,
 * and again as that is there if it is still near, as after a short one. Its children are what a person sees
 * who gets there first, such as a `Status` that the page is on its way. Render it right after the list, while
 * there are pages left. After a failure it is `paused`, or it would ask without end, and has a button that asks
 * again. As the button goes with its press, focus goes to the last row, and by Tab to the first of the new ones.
 */
export function InfiniteScroll({
  ref,
  loading,
  paused,
  ahead,
  onLoadMore,
  children,
  ...props
}: InfiniteScrollProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const waiting = !loading && !paused
  const onLoadMoreCallback = useEffectEvent(onLoadMore)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  useEffect(() => watchFocus(rootRef.current!), [])

  useEffect(() => {
    if (waiting) {
      return watchEnd(rootRef.current!, onLoadMoreCallback, ahead)
    }
  }, [waiting, ahead])

  return (
    <div
      {...props}
      ref={rootRef}
    >
      {children}
    </div>
  )
}
