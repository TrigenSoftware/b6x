import { LIVE_REGION_DELAY } from '@b6x/common'
import { signal } from 'nanoviews/store'
import {
  type Attributes,
  component$,
  effect$,
  fragment,
  span,
  if_
} from 'nanoviews'

export interface StatusProps extends Omit<Attributes<'span'>, 'role'> {}

/**
 * A message that assistive technologies announce as it comes, without moving focus: what is being
 * saved, what has been found. It is in the page before its message, which is heard then even when
 * both come together. Without a message it stays empty, ready for the next.
 */
export const Status = /* @__PURE__ */ component$((props: StatusProps, children) => {
  const $ready = signal(false)

  effect$(() => {
    const timeout = setTimeout(() => $ready(true), LIVE_REGION_DELAY)

    return () => clearTimeout(timeout)
  })

  return (
    span({
      role: 'status',
      ...props
    })(
      if_($ready)(
        () => fragment(...children)
      )
    )
  )
})
