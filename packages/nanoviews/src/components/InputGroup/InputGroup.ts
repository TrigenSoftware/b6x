import {
  type Attributes,
  type Child,
  component$,
  span
} from 'nanoviews'
import { keepFocus } from '@b6x/common'
import styles from '@b6x/common/components/InputGroup/InputGroup.module.css'

export interface InputGroupProps extends Attributes<'span'> {
  /**
   * What lies over the start of the control, such as an icon. A stylesheet finds it by
   * `[data-part=start]`.
   */
  start?: Child
  /**
   * What lies over the end of the control, such as a unit or a button that clears it. A stylesheet
   * finds it by `[data-part=end]`.
   */
  end?: Child
}

/**
 * A control with something laid over its edges. The control is its only child and stays the field,
 * with its own look and states: a press on an icon lands in it, and a button takes its own. The room
 * for what lies there is the application's, a padding of the control. A press on a button leaves focus
 * in the control, and the keyboard takes it to the button. So one that goes away with what it acts on,
 * such as one that clears a search, gives focus to the control first.
 */
export const InputGroup = /* @__PURE__ */ component$(({
  class: className,
  start,
  end,
  ...props
}: InputGroupProps, children) => (
  span({
    class: [styles.root, className],
    ...props
  })(
    start && span({
      'data-part': 'start',
      onMouseDown: keepFocus
    })(
      start
    ),
    ...children,
    end && span({
      'data-part': 'end',
      onMouseDown: keepFocus
    })(
      end
    )
  )
))
