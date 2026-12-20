import type { ComponentPropsWithRef } from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/Radio/Radio.module.css'
import {
  type BusyProps,
  onBusy
} from '../../shared/busy.ts'

export interface RadioProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'readOnly' | 'children' | keyof BusyProps>, BusyProps {}

/**
 * A radio, one of the group its `name` makes. While `busy` it refuses a click, which Space, its
 * label and an arrow key raise too: an arrow still moves focus along the group, and the choice
 * stays. It takes no `readOnly`, which does nothing on a radio.
 */
export function Radio({
  className,
  busy: busyProp,
  disabled,
  onClickCapture,
  ...props
}: RadioProps) {
  const busy = (busyProp && !disabled) || undefined

  return (
    <input
      className={clsx(styles.root, className)}
      type='radio'
      disabled={disabled}
      {...props}
      onClickCapture={onBusy(busy, onClickCapture)}
      aria-disabled={busy}
    />
  )
}
