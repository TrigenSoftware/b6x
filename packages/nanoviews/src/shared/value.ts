import type {
  Attributes,
  FormEvent
} from 'nanoviews'
import {
  type Signalish,
  $get,
  isAccessor
} from 'nanoviews/store'
import { refuseEvent } from '@b6x/common'

/**
 * `onBusy` for the `input` event of a text field, which is read-only while busy: it refuses what
 * the browser still writes, such as an autofill, and a field bound to a signal takes its value
 * back, or it would show one the signal does not hold.
 * @param busy - Whether the field is busy.
 * @param value - The `value` prop of the field.
 * @param handler - The consumer's own handler, for when it is not.
 * @returns The handler to put on the element, in the capture phase.
 */
/* @__NO_SIDE_EFFECTS__ */
export function onBusyInput<T extends HTMLInputElement | HTMLTextAreaElement>(
  busy: Signalish<boolean | undefined>,
  value: Attributes<'input'>['value'],
  handler: ((event: FormEvent<T>) => void) | undefined
) {
  return (event: FormEvent<T>) => {
    if ($get(busy)) {
      refuseEvent(event)

      if (isAccessor(value)) {
        event.target.value = value() ?? ''
      }
    } else {
      handler?.(event)
    }
  }
}
