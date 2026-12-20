import {
  type ComponentPropsWithRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/Checkbox/Checkbox.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy
} from '../../shared/busy.ts'

/**
 * The third state of a checkbox, for `checked`: it stands for a group of boxes, and some of them are
 * ticked, not all. A stylesheet finds it by `:indeterminate`, and a screen reader says "mixed".
 */
export const Indeterminate = /* @__PURE__ */ Symbol.for('Indeterminate')

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'checked' | 'readOnly' | 'children' | keyof BusyProps>, BusyProps {
  /**
   * A press on an `Indeterminate` one ticks it.
   */
  checked?: boolean | typeof Indeterminate
}

/**
 * A checkbox. While `busy` it refuses a click, which Space and its label raise too, and keeps focus
 * and its Tab stop. It takes no `readOnly`, which does nothing on a checkbox.
 */
export function Checkbox({
  ref,
  className,
  checked,
  busy: busyProp,
  disabled,
  onClickCapture,
  ...props
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const indeterminate = checked === Indeterminate
  const busy = isBusy(busyProp, disabled)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => inputRef.current!, [])

  // No attribute sets it, and a press clears it: every render puts it back
  useLayoutEffect(() => {
    inputRef.current!.indeterminate = indeterminate
  })

  return (
    <input
      className={clsx(styles.root, className)}
      type='checkbox'
      checked={indeterminate ? false : checked}
      disabled={disabled}
      {...props}
      ref={inputRef}
      onClickCapture={onBusy(busy, onClickCapture)}
      aria-disabled={busy}
    />
  )
}
