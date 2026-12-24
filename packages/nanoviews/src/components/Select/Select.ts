import { isPickerKey } from '@b6x/common'
import {
  type SingleSelectHTMLAttributes,
  component$,
  select
} from 'nanoviews'
import styles from '@b6x/common/components/Select/Select.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy,
  onBusyKey
} from '../../shared/busy.ts'

export interface SelectProps extends Omit<SingleSelectHTMLAttributes<HTMLSelectElement>, 'multiple' | 'size' | keyof BusyProps>, BusyProps {}

/**
 * One option of a list that a press opens. A select has no read-only state, so while `busy` it
 * refuses the press and the keys that would change it or open its list, and keeps focus and its Tab
 * stop. The other keys still reach their handlers. No handler of its value hears of one the browser
 * still writes, such as an autofill or a choice from the list a press on its label opens on an
 * iPhone: a select bound to a signal goes back to its own.
 */
export const Select = /* @__PURE__ */ component$(({
  class: className,
  busy,
  disabled,
  onMouseDownCapture,
  onClickCapture,
  onKeyDownCapture,
  onInputCapture,
  onChangeCapture,
  ...props
}: SelectProps, children) => {
  const $busy = isBusy(busy, disabled)

  return (
    select({
      class: [styles.root, className],
      disabled,
      ...props,
      // The mouse opens the list as it goes down, and a press on the label as a click
      onMouseDownCapture: onBusy($busy, onMouseDownCapture),
      onClickCapture: onBusy($busy, onClickCapture),
      onKeyDownCapture: onBusyKey($busy, isPickerKey, onKeyDownCapture),
      onInputCapture: onBusy($busy, onInputCapture),
      onChangeCapture: onBusy($busy, onChangeCapture),
      'aria-disabled': $busy
    })(
      ...children
    )
  )
})
