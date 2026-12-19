import { $get } from 'nanoviews/store'
import {
  type Child,
  type PolymorphicProps,
  button,
  polymorphic$,
  span
} from 'nanoviews'
import styles from '@b6x/common/components/Button/Button.module.css'
import {
  type BusyProps,
  onBusy
} from '../../shared/busy.ts'

interface BaseButtonProps extends BusyProps {
  /**
   * What stands before its words, such as an icon. A stylesheet finds it by `[data-part=start]`.
   */
  start?: Child
  /**
   * What stands after its words. A stylesheet finds it by `[data-part=end]`.
   */
  end?: Child
}

export type ButtonProps = BaseButtonProps & PolymorphicProps<'button'>

/**
 * A button that submits no form unless its `type` says so, or with `as` a link styled as one.
 * While `busy` it refuses a click, which Enter, Space and the implicit submit of a form raise too,
 * a middle click, which would open a link in a new tab, and the focus a press would give it: the
 * second press of a double one leaves focus where the first sent it.
 */
export const Button = /* @__PURE__ */ polymorphic$(({
  class: className,
  as = button,
  type = as === button ? 'button' : undefined,
  busy,
  disabled,
  start,
  end,
  onMouseDownCapture,
  onClickCapture,
  onAuxClickCapture,
  ...props
}: ButtonProps, children) => {
  const $busy = () => ($get(busy) && !$get(disabled)) || undefined

  return (
    as({
      class: [styles.root, className],
      type,
      disabled,
      ...props,
      onMouseDownCapture: onBusy($busy, onMouseDownCapture),
      onClickCapture: onBusy($busy, onClickCapture),
      onAuxClickCapture: onBusy($busy, onAuxClickCapture),
      'aria-disabled': $busy
    })(
      start && span({
        'data-part': 'start'
      })(
        start
      ),
      ...children,
      end && span({
        'data-part': 'end'
      })(
        end
      )
    )
  )
})
