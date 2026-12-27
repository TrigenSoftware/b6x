import {
  type Child,
  type PolymorphicProps,
  polymorphic$,
  span
} from 'nanoviews'
import {
  keepFocus,
  keepFocusAround
} from '@b6x/common'
import styles from '@b6x/common/components/InputGroup/InputGroup.module.css'

interface BaseInputGroupProps {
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

export type InputGroupProps = BaseInputGroupProps & PolymorphicProps<'span'>

/**
 * A control with something laid over its edges. The control is its only child and stays the field,
 * with its own look and states: a press on an icon lands in it, and a button takes its own. The room
 * for what lies there is the application's, a padding of the control. A press on a button leaves focus
 * in the control, and the keyboard takes it to the button. So one that goes away with what it acts on,
 * such as one that clears a search, gives focus to the control first.
 * With `as` it is a label: the words in it name the control, and a press on them leads into it. It holds
 * no button then, whose words would go into the name. Where the application lays words beside the
 * control, and not over it, a press on them takes no focus from it.
 */
export const InputGroup = /* @__PURE__ */ polymorphic$(({
  class: className,
  as = span,
  start,
  end,
  onMouseDown,
  ...props
}: InputGroupProps, children) => (
  as({
    class: [styles.root, className],
    ...props,
    onMouseDown(event) {
      onMouseDown?.(event)
      keepFocusAround(event)
    }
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
