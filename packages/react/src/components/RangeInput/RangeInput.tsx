import {
  type ComponentPropsWithRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import {
  isRangeKey,
  refuseTouch
} from '@b6x/common/components/RangeInput'
import clsx from 'clsx'
import styles from '@b6x/common/components/RangeInput/RangeInput.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy,
  onBusyKey
} from '../../shared/busy.ts'

export interface RangeInputProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'readOnly' | 'children' | keyof BusyProps>, BusyProps {}

/**
 * A number between two others, which a person sets by moving a thumb along a line, such as a volume. A
 * range has no read-only state, so while `busy` it refuses the press, the finger and the keys that would
 * move the thumb, and keeps focus and its Tab stop. The other keys still reach their handlers. No handler
 * of its value hears of one the browser still writes: a controlled range goes back to its own.
 */
export function RangeInput({
  ref,
  className,
  busy: busyProp,
  disabled,
  onMouseDownCapture,
  onKeyDownCapture,
  onInput,
  onChange,
  ...props
}: RangeInputProps) {
  const rangeRef = useRef<HTMLInputElement>(null)
  const busy = isBusy(busyProp, disabled)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rangeRef.current!, [])

  // The handlers of React cannot refuse a finger
  useLayoutEffect(() => {
    if (busy) {
      return refuseTouch(rangeRef.current!)
    }
  }, [busy])

  return (
    <input
      className={clsx(styles.root, className)}
      disabled={disabled}
      {...props}
      ref={rangeRef}
      // The props of `useNumberState` have a type of their own
      type='range'
      onMouseDownCapture={onBusy(busy, onMouseDownCapture)}
      onKeyDownCapture={onBusyKey(busy, isRangeKey, onKeyDownCapture)}
      onInput={onBusy(busy, onInput)}
      onChange={onBusy(busy, onChange)}
      aria-disabled={busy}
    />
  )
}
