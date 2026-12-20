import type { EmptyValue } from 'nanoviews'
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
 * Whether a control is busy: a disabled one never is.
 * @param busy - The `busy` prop of the control.
 * @param disabled - Its `disabled` prop.
 * @returns The accessor of `true`, or `undefined`, which leaves the attribute rendered from it out.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isBusy(
  busy: Signalish<boolean | EmptyValue>,
  disabled: Signalish<boolean | EmptyValue>
) {
  return () => ($get(busy) && !$get(disabled)) || undefined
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

/**
 * `onBusy` for a control that refuses only some of the keys while busy, those that would change it,
 * and lets the others through, such as Tab.
 * @param busy - Whether the control is busy.
 * @param isRefused - Tells the keys to refuse.
 * @param handler - The consumer's own handler, for the keys let through.
 * @returns The handler to put on the element.
 */
/* @__NO_SIDE_EFFECTS__ */
export function onBusyKey<E extends RefusableEvent>(
  busy: Signalish<boolean | undefined>,
  isRefused: (event: E) => boolean,
  handler: ((event: E) => void) | undefined
) {
  return (event: E) => onBusy($get(busy) && isRefused(event), handler)(event)
}
