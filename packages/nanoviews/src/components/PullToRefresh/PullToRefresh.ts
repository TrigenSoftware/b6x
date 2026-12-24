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
import { watchPullToRefresh } from '@b6x/common/components/PullToRefresh'
import styles from '@b6x/common/components/PullToRefresh/PullToRefresh.module.css'

export interface PullToRefreshProps extends Attributes<'div'> {
  /**
   * What the pull has asked for is on its way: until that has come it stays where letting go refreshes, and
   * the page is not pulled again.
   */
  refreshing?: Signalish<boolean | undefined>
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
export const PullToRefresh = /* @__PURE__ */ component$(({
  class: className,
  ref,
  refreshing,
  onRefresh,
  ...props
}: PullToRefreshProps, children) => {
  let root: HTMLElement

  effect$(() => {
    if (!$get(refreshing)) {
      return watchPullToRefresh(root, onRefresh)
    }
  })

  return (
    div({
      class: [styles.root, className],
      'aria-hidden': 'true',
      ...props,
      ref: [
        (target) => {
          if (target) {
            root = target
          }
        },
        ref
      ],
      'data-refreshing': () => ($get(refreshing) ? '' : undefined)
    })(
      ...children
    )
  )
})
