import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  div,
  effect$
} from 'nanoviews'
import { watchTooltip } from '@b6x/common/components/Tooltip'
import styles from '@b6x/common/components/Tooltip/Tooltip.module.css'

export interface TooltipProps extends Omit<Attributes<'div'>, 'popover'> {
  /**
   * The control that it is about: a signal in the `ref` of that.
   */
  anchor: Signalish<HTMLElement | null>
  /**
   * How long a mouse rests on the control before it shows, in milliseconds: 300 by default.
   */
  delay?: Signalish<number | undefined>
  /**
   * Set while it leaves, for its motion.
   */
  'data-hiding'?: never
}

/**
 * A few words over the page at a control, such as the name of a button with an icon alone. They come as a
 * mouse rests on the control, and at once as the keyboard moves focus to it. A press or any key hides them,
 * and Escape does it alone, leaving the dialog around open. A finger sees none, and assistive technologies
 * pass over them: the control has a name of its own. They stand under the control, in the middle of it, or
 * where there is room, and `position-area` puts them elsewhere. A browser that cannot place them by the
 * control, such as Safari 18, shows none.
 */
export const Tooltip = /* @__PURE__ */ component$(({
  class: className,
  ref,
  anchor,
  delay,
  ...props
}: TooltipProps, children) => {
  let tooltip: HTMLElement

  effect$(() => {
    const control = $get(anchor)

    if (control) {
      return watchTooltip(tooltip, control, $get(delay))
    }
  })

  return (
    div({
      class: [styles.root, className],
      'aria-hidden': true,
      ...props,
      ref: [
        (target) => {
          if (target) {
            tooltip = target
          }
        },
        ref
      ],
      popover: 'manual'
    })(
      ...children
    )
  )
})
