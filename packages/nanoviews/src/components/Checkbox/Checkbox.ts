import { $get } from 'nanoviews/store'
import {
  type Attributes,
  component$,
  input
} from 'nanoviews'
import styles from '@b6x/common/components/Checkbox/Checkbox.module.css'
import {
  type BusyProps,
  onBusy
} from '../../shared/busy.ts'

export interface CheckboxProps extends Omit<Attributes<'input'>, 'type' | 'readOnly' | keyof BusyProps>, BusyProps {}

/**
 * A checkbox. While `busy` it refuses a click, which Space and its label raise too, and keeps focus
 * and its Tab stop. It takes no `readOnly`, which does nothing on a checkbox. One that stands for a
 * group of boxes, some of them ticked, has `Indeterminate` of Nanoviews in `checked`.
 */
export const Checkbox = /* @__PURE__ */ component$(({
  class: className,
  busy,
  disabled,
  onClickCapture,
  ...props
}: CheckboxProps) => {
  const $busy = () => ($get(busy) && !$get(disabled)) || undefined

  return (
    input({
      class: [styles.root, className],
      type: 'checkbox',
      disabled,
      ...props,
      onClickCapture: onBusy($busy, onClickCapture),
      'aria-disabled': $busy
    })
  )
})
