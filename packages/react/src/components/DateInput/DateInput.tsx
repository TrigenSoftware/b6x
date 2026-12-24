import type {
  ComponentPropsWithRef,
  FocusEvent
} from 'react'
import {
  type DateInputType,
  isIOS,
  isPickerKey
} from '@b6x/common'
import clsx from 'clsx'
import styles from '@b6x/common/components/DateInput/DateInput.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy,
  onBusyKey
} from '../../shared/busy.ts'

export interface DateInputProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'readOnly' | 'children' | keyof BusyProps>, BusyProps {
  type?: DateInputType
}

/**
 * Let Reset in the calendar of an iPhone empty the field. It puts the attribute `value` back, and
 * React writes there each value of a controlled field, so nothing would change: while the field is in
 * focus, and the calendar may be open, the attribute is away. Out of focus it is back, for the reset
 * of the form after an action of React.
 * @param input - The field, as it takes focus.
 */
function allowReset(input: HTMLInputElement) {
  const { value } = input
  const observer = new MutationObserver(() => input.removeAttribute('value'))

  input.removeAttribute('value')
  // One that only the attribute has set would go with it
  input.value = value
  observer.observe(input, {
    attributeFilter: ['value']
  })
  input.addEventListener('blur', () => {
    observer.disconnect()
    input.defaultValue = input.value
  }, {
    once: true
  })
}

/**
 * A day, a time or both, typed in part by part or chosen in the calendar of the browser or the phone.
 * No browser holds a date read-only, so while `busy` it refuses the press and the keys that would
 * change it or open its calendar, and keeps focus and its Tab stop. The other keys still reach their
 * handlers. No handler of its value hears of one the browser still writes, such as a choice from the
 * calendar a press on its label opens on an iPhone: a controlled field goes back to its own.
 */
export function DateInput({
  className,
  type = 'date',
  value,
  busy: busyProp,
  disabled,
  onFocus,
  onMouseDownCapture,
  onClickCapture,
  onKeyDownCapture,
  onKeyUpCapture,
  onInput,
  onChange,
  ...props
}: DateInputProps) {
  const busy = isBusy(busyProp, disabled)
  const onFocusCallback = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event)

    if (value !== undefined && isIOS()) {
      allowReset(event.currentTarget)
    }
  }

  return (
    <input
      className={clsx(styles.root, className)}
      type={type}
      value={value}
      disabled={disabled}
      {...props}
      onFocus={onFocusCallback}
      // The press on the label comes as a click alone
      onMouseDownCapture={onBusy(busy, onMouseDownCapture)}
      onClickCapture={onBusy(busy, onClickCapture)}
      onKeyDownCapture={onBusyKey(busy, isPickerKey, onKeyDownCapture)}
      // Safari opens the calendar as Space goes up
      onKeyUpCapture={onBusyKey(busy, isPickerKey, onKeyUpCapture)}
      onInput={onBusy(busy, onInput)}
      onChange={onBusy(busy, onChange)}
      aria-disabled={busy}
    />
  )
}
