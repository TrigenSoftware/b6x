import type { TextInputType } from '@b6x/common'
import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  input
} from 'nanoviews'
import styles from '@b6x/common/components/TextInput/TextInput.module.css'
import {
  type BusyProps,
  onBusy
} from '../../shared/busy.ts'
import { onBusyInput } from '../../shared/value.ts'

export interface TextInputProps extends Omit<Attributes<'input'>, 'type' | keyof BusyProps>, BusyProps {
  type?: Signalish<TextInputType | undefined>
}

/**
 * A line of text or a number. While `busy` it is read-only, which keeps focus and its Tab stop, and
 * no handler of its value hears of one the browser still writes, such as an autofill: a field bound
 * to a signal goes back to its own. The keys and the clipboard still reach their handlers, since
 * they change nothing: one that acts on them, such as Enter to search, checks busy itself.
 */
export const TextInput = /* @__PURE__ */ component$(({
  class: className,
  type = 'text',
  value,
  busy,
  disabled,
  readOnly,
  onInputCapture,
  onChangeCapture,
  ...props
}: TextInputProps) => {
  const $busy = () => ($get(busy) && !$get(disabled)) || undefined

  return (
    input({
      class: [styles.root, className],
      type,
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
