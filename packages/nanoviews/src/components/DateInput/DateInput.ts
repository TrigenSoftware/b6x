import type { Signalish } from 'nanoviews/store'
import {
  type DateInputType,
  isPickerKey
} from '@b6x/common'
import {
  type Attributes,
  component$,
  input
} from 'nanoviews'
import styles from '@b6x/common/components/DateInput/DateInput.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy,
  onBusyKey
} from '../../shared/busy.ts'

export interface DateInputProps extends Omit<Attributes<'input'>, 'type' | 'readOnly' | keyof BusyProps>, BusyProps {
  type?: Signalish<DateInputType | undefined>
}

/**
 * A day, a time or both, typed in part by part or chosen in the calendar of the browser or the phone.
 * No browser holds a date read-only, so while `busy` it refuses the press and the keys that would
 * change it or open its calendar, and keeps focus and its Tab stop. The other keys still reach their
 * handlers. No handler of its value hears of one the browser still writes, such as a choice from the
 * calendar a press on its label opens on an iPhone: a field bound to a signal goes back to its own.
 */
export const DateInput = /* @__PURE__ */ component$(({
  class: className,
  type = 'date',
  busy,
  disabled,
  onMouseDownCapture,
  onClickCapture,
  onKeyDownCapture,
  onKeyUpCapture,
  onInputCapture,
  onChangeCapture,
  ...props
}: DateInputProps) => {
  const $busy = isBusy(busy, disabled)

  return (
    input({
      class: [styles.root, className],
      type,
      disabled,
      ...props,
      // The press on the label comes as a click alone
      onMouseDownCapture: onBusy($busy, onMouseDownCapture),
      onClickCapture: onBusy($busy, onClickCapture),
      onKeyDownCapture: onBusyKey($busy, isPickerKey, onKeyDownCapture),
      // Safari opens the calendar as Space goes up
      onKeyUpCapture: onBusyKey($busy, isPickerKey, onKeyUpCapture),
      onInputCapture: onBusy($busy, onInputCapture),
      onChangeCapture: onBusy($busy, onChangeCapture),
      'aria-disabled': $busy
    })
  )
})
