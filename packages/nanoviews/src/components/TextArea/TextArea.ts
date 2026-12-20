import { $get } from 'nanoviews/store'
import {
  type Attributes,
  component$,
  textarea
} from 'nanoviews'
import styles from '@b6x/common/components/TextArea/TextArea.module.css'
import {
  type BusyProps,
  onBusy
} from '../../shared/busy.ts'
import { onBusyInput } from '../../shared/value.ts'

export interface TextAreaProps extends Omit<Attributes<'textarea'>, keyof BusyProps>, BusyProps {}

/**
 * Lines of text. While `busy` it is read-only, which keeps focus and its Tab stop, and no handler of
 * its value hears of one the browser still writes: a field bound to a signal goes back to its own.
 * The keys and the clipboard still reach their handlers, since they change nothing: one that acts on
 * them, such as Ctrl+Enter to send, checks busy itself.
 */
export const TextArea = /* @__PURE__ */ component$(({
  class: className,
  value,
  busy,
  disabled,
  readOnly,
  onInputCapture,
  onChangeCapture,
  ...props
}: TextAreaProps) => {
  const $busy = () => ($get(busy) && !$get(disabled)) || undefined

  return (
    textarea({
      class: [styles.root, className],
      value,
      disabled,
      ...props,
      readOnly: () => $get(readOnly) || $busy(),
      onInputCapture: onBusyInput($busy, value, onInputCapture),
      onChangeCapture: onBusy($busy, onChangeCapture),
      'aria-disabled': $busy
    })
  )
})
