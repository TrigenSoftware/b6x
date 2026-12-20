import type { ComponentPropsWithRef } from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/TextArea/TextArea.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy
} from '../../shared/busy.ts'

export interface TextAreaProps extends Omit<ComponentPropsWithRef<'textarea'>, 'children' | keyof BusyProps>, BusyProps {}

/**
 * Lines of text. While `busy` it is read-only, which keeps focus and its Tab stop, and no handler of
 * its value hears of one the browser still writes: a controlled field goes back to its own. The keys
 * and the clipboard still reach their handlers, since they change nothing: one that acts on them,
 * such as Ctrl+Enter to send, checks busy itself.
 */
export function TextArea({
  className,
  busy: busyProp,
  disabled,
  readOnly,
  onInput,
  onChange,
  ...props
}: TextAreaProps) {
  const busy = isBusy(busyProp, disabled)

  return (
    <textarea
      className={clsx(styles.root, className)}
      disabled={disabled}
      {...props}
      readOnly={readOnly || busy}
      onInput={onBusy(busy, onInput)}
      onChange={onBusy(busy, onChange)}
      aria-disabled={busy}
    />
  )
}
