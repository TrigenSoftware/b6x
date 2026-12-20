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
  busy?: boolean
  /**
   * Rendered from `busy`, so that nothing looks unavailable and still takes a press.
   */
  'aria-disabled'?: never
}

/**
 * Whether a control is busy: a disabled one never is.
 * @param busy - The `busy` prop of the control.
 * @param disabled - Its `disabled` prop.
 * @returns `true`, or `undefined`, which leaves the attribute rendered from it out.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isBusy(busy: boolean | undefined, disabled: boolean | undefined) {
  return (busy && !disabled) || undefined
}

/**
 * A handler that refuses the event while the control is busy. A press is refused in the capture
 * phase, before any handler hears of it. A change of a value is refused in the bubble phase, in
 * place of the control's own `onInput` and `onChange`: stopped earlier, the event would not reach
 * React, which puts the value of a controlled field back.
 * @param busy - Whether the control is busy.
 * @param handler - The consumer's own handler, for when it is not.
 * @returns The handler to put on the element.
 */
/* @__NO_SIDE_EFFECTS__ */
export function onBusy<E extends RefusableEvent>(
  busy: boolean | undefined,
  handler: ((event: E) => void) | undefined
) {
  return busy ? refuseEvent : handler
}

/**
 * `onBusy` for a control that refuses only some of the keys while busy, those that would change it,
 * and lets the others through, such as Tab.
 * @param busy - Whether the control is busy.
 * @param isRefused - Tells the keys to refuse.
 * @param handler - The consumer's own handler, for the keys let through.
 * @returns The handler to put on the element, in the capture phase.
 */
/* @__NO_SIDE_EFFECTS__ */
export function onBusyKey<E extends RefusableEvent>(
  busy: boolean | undefined,
  isRefused: (event: E) => boolean,
  handler: ((event: E) => void) | undefined
) {
  return busy
    ? (event: E) => onBusy(isRefused(event), handler)?.(event)
    : handler
}
