import {
  type Attributes,
  component$,
  effect$,
  input
} from 'nanoviews'
import {
  isRangeKey,
  refuseTouch
} from '@b6x/common/components/RangeInput'
import styles from '@b6x/common/components/RangeInput/RangeInput.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy,
  onBusyKey
} from '../../shared/busy.ts'

export interface RangeInputProps extends Omit<Attributes<'input'>, 'type' | 'readOnly' | keyof BusyProps>, BusyProps {}

/**
 * A number between two others, which a person sets by moving a thumb along a line, such as a volume. A
 * range has no read-only state, so while `busy` it refuses the press, the finger and the keys that would
 * move the thumb, and keeps focus and its Tab stop. The other keys still reach their handlers. No handler
 * of its value hears of one the browser still writes: a range bound to a signal goes back to its own.
 */
export const RangeInput = /* @__PURE__ */ component$(({
  class: className,
  ref,
  busy,
  disabled,
  onMouseDownCapture,
  onKeyDownCapture,
  onInputCapture,
  onChangeCapture,
  ...props
}: RangeInputProps) => {
  const $busy = isBusy(busy, disabled)
  let range: HTMLInputElement

  effect$(() => {
    if ($busy()) {
      return refuseTouch(range)
    }
  })

  return (
    input({
      class: [styles.root, className],
      type: 'range',
      disabled,
      ...props,
      ref: [
        (target) => {
          if (target) {
            range = target
          }
        },
        ref
      ],
      onMouseDownCapture: onBusy($busy, onMouseDownCapture),
      onKeyDownCapture: onBusyKey($busy, isRangeKey, onKeyDownCapture),
      onInputCapture: onBusy($busy, onInputCapture),
      onChangeCapture: onBusy($busy, onChangeCapture),
      'aria-disabled': $busy
    })
  )
})
