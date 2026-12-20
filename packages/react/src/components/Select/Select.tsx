import type { ComponentPropsWithRef } from 'react'
import { isSelectKey } from '@b6x/common'
import clsx from 'clsx'
import styles from '@b6x/common/components/Select/Select.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy,
  onBusyKey
} from '../../shared/busy.ts'

export interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'multiple' | 'size' | keyof BusyProps>, BusyProps {
  value?: string | number
  defaultValue?: string | number
}

/**
 * One option of a list that a press opens. A select has no read-only state, so while `busy` it
 * refuses the press and the keys that would change it or open its list, and keeps focus and its Tab
 * stop. The other keys still reach their handlers. No handler of its value hears of one the browser
 * still writes, such as an autofill or a choice from the list a press on its label opens on an
 * iPhone: a controlled select goes back to its own.
 */
export function Select({
  className,
  busy: busyProp,
  disabled,
  onMouseDownCapture,
  onClickCapture,
  onKeyDownCapture,
  onInput,
  onChange,
  children,
  ...props
}: SelectProps) {
  const busy = isBusy(busyProp, disabled)

  return (
    <select
      className={clsx(styles.root, className)}
      disabled={disabled}
      {...props}
      // The mouse opens the list as it goes down, and a press on the label as a click
      onMouseDownCapture={onBusy(busy, onMouseDownCapture)}
      onClickCapture={onBusy(busy, onClickCapture)}
      onKeyDownCapture={onBusyKey(busy, isSelectKey, onKeyDownCapture)}
      onInput={onBusy(busy, onInput)}
      onChange={onBusy(busy, onChange)}
      aria-disabled={busy}
    >
      {children}
    </select>
  )
}
