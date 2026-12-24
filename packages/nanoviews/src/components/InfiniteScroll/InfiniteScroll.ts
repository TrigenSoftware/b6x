import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  div,
  effect$
} from 'nanoviews'
import { watchEnd } from '@b6x/common/components/InfiniteScroll'

export interface InfiniteScrollProps extends Attributes<'div'> {
  /**
   * The next page is on its way: it asks for none until that has come.
   */
  loading: Signalish<boolean>
  /**
   * How near the end comes before it asks, in heights of the window: 0.5 by default, so that at the pace
   * of reading the page is there before the end is seen.
   */
  ahead?: Signalish<number | undefined>
  /**
   * The end is near, and there is no page on its way: load the next one.
   */
  onLoadMore(): void
}

/**
 * The end of a list that comes a page at a time: it asks for the next one as it comes near, once for each,
 * and again as that is there if it is still near, as after a short one. Its children are what a person sees
 * who gets there first, such as a `Status` that the page is on its way. Render it while there are pages left,
 * and after a failure a button that asks again in its place, or it would ask by itself without end.
 */
export const InfiniteScroll = /* @__PURE__ */ component$(({
  ref,
  loading,
  ahead,
  onLoadMore,
  ...props
}: InfiniteScrollProps, children) => {
  let root: HTMLElement

  effect$(() => {
    if (!$get(loading)) {
      return watchEnd(root, onLoadMore, $get(ahead))
    }
  })

  return (
    div({
      ...props,
      ref: [
        (target) => {
          if (target) {
            root = target
          }
        },
        ref
      ]
    })(
      ...children
    )
  )
})
