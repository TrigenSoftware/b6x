import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type RefusableEvent,
  refuseEvent
} from '@b6x/common'

/**
 * A busy control waits for work in flight, such as the submit of its form: it keeps focus and its
 * Tab stop, refuses every press and is announced as unavailable. Not `disabled`, which would throw
 * focus to the body as the work starts. A disabled control is never busy.
 */
export interface BusyProps {
  busy?: Signalish<boolean | undefined>
  /**
   * Rendered from `busy`, so that nothing looks unavailable and still takes a press.
   */
  'aria-disabled'?: never
}

/**
 * A handler of the capture phase that refuses the event while the control is busy.
 * @param busy - Whether the control is busy.
 * @param handler - The consumer's own handler, for when it is not.
 * @returns The handler to put on the element.
 */
/* @__NO_SIDE_EFFECTS__ */
export function onBusy<E extends RefusableEvent>(
  busy: Signalish<boolean | undefined>,
  handler: ((event: E) => void) | undefined
) {
  return (event: E) => {
    if ($get(busy)) {
      refuseEvent(event)
    } else {
      handler?.(event)
    }
  }
}
