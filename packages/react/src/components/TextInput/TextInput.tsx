import type { ComponentPropsWithRef } from 'react'
import type { TextInputType } from '@b6x/common'
import clsx from 'clsx'
import styles from '@b6x/common/components/TextInput/TextInput.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy
} from '../../shared/busy.ts'

export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'children' | keyof BusyProps>, BusyProps {
  type?: TextInputType
}

/**
 * A line of text or a number. While `busy` it is read-only, which keeps focus and its Tab stop, and
 * no handler of its value hears of one the browser still writes, such as an autofill: a controlled
 * field goes back to its own. The keys and the clipboard still reach their handlers, since they
 * change nothing: one that acts on them, such as Enter to search, checks busy itself.
 */
export function TextInput({
  className,
  type = 'text',
  busy: busyProp,
  disabled,
  readOnly,
  onInput,
  onChange,
  ...props
}: TextInputProps) {
  const busy = isBusy(busyProp, disabled)

  return (
    <input
      className={clsx(styles.root, className)}
      type={type}
      disabled={disabled}
      {...props}
      readOnly={readOnly || busy}
      onInput={onBusy(busy, onInput)}
      onChange={onBusy(busy, onChange)}
      aria-disabled={busy}
    />
  )
}
