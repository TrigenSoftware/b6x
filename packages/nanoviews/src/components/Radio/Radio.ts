import { $get } from 'nanoviews/store'
import {
  type Attributes,
  component$,
  input
} from 'nanoviews'
import styles from '@b6x/common/components/Radio/Radio.module.css'
import {
  type BusyProps,
  onBusy
} from '../../shared/busy.ts'

export interface RadioProps extends Omit<Attributes<'input'>, 'type' | 'readOnly' | keyof BusyProps>, BusyProps {}

/**
 * A radio, one of the group its `name` makes. While `busy` it refuses a click, which Space, its
 * label and an arrow key raise too: an arrow still moves focus along the group, and the choice
 * stays. It takes no `readOnly`, which does nothing on a radio.
 */
export const Radio = /* @__PURE__ */ component$(({
  class: className,
  busy,
  disabled,
  onClickCapture,
  ...props
}: RadioProps) => {
  const $busy = () => ($get(busy) && !$get(disabled)) || undefined

  return (
    input({
      class: [styles.root, className],
      type: 'radio',
      disabled,
      ...props,
      onClickCapture: onBusy($busy, onClickCapture),
      'aria-disabled': $busy
    })
  )
})
