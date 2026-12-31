import {
  type Signalish,
  $get,
  signal,
  untracked
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  div,
  effect$,
  fragment,
  if_
} from 'nanoviews'
import {
  hidePopover,
  leavePopover,
  showPopover,
  watchPopover
} from '@b6x/common/components/Popover'
import styles from '@b6x/common/components/Popover/Popover.module.css'

export interface PopoverProps extends Omit<Attributes<'div'>, 'popover' | 'inert' | 'onCancel' | 'onClose'> {
  /**
   * Whether it is open. Only its owner closes it.
   */
  open: Signalish<boolean>
  /**
   * What it stands by, such as the button that opens it: a signal in the `ref` of that.
   */
  anchor: Signalish<HTMLElement | null>
  /**
   * Set while it leaves, for its motion.
   */
  'data-hiding'?: never
  /**
   * It has opened, with its contents in it, or has turned back on its way out. `startFocus` here starts focus in
   * it, as in a dialog.
   */
  onOpen?(popover: HTMLDivElement): void
  /**
   * It is asked to close, by Escape, the back gesture, a press outside, focus that goes outside or a
   * breakpoint that hides its anchor: its owner closes it, or it stays. A finger outside presses what
   * is under it too, unless the event is prevented.
   */
  onCancel?(event: Event): void
  /**
   * It has closed, after its way out: what it showed may go.
   */
  onClose?(event: ToggleEvent): void
}

/**
 * What opens over the page at its anchor and leaves the page in reach: the native popover with its
 * `open` in the hands of its owner. As it closes, it first leaves: it is still over the page, with
 * `data-hiding`, until the transitions that the application puts on that have run. Focus that was in
 * it goes back to what had it, or else to the anchor, and under a finger to no field, which would
 * raise the on-screen keyboard. Its contents are there only while it is. It stands under its anchor,
 * from the start of it, or where there is room, and `position-area` puts it elsewhere.
 */
export const Popover = /* @__PURE__ */ component$(({
  class: className,
  ref,
  open,
  anchor,
  onOpen,
  onCancel,
  onClose,
  onToggle,
  ...props
}: PopoverProps, children) => {
  let element: HTMLDivElement
  const $shown = signal(false)

  effect$(() => {
    // With nobody to hear, Escape is not taken from the others
    if (onCancel && $get(open)) {
      return watchPopover(element, () => $get(anchor), onCancel)
    }
  })

  // Before the next one, to hear of `$shown` as that shows the popover: the contents, which have listened since
  // before that, are there first. `open` is read last, to be heard of after the next one: a popover that turns back,
  // of which no `toggle` tells, takes no focus until that has run
  effect$(() => {
    if ($shown() && $get(open)) {
      untracked(() => onOpen?.(element))
    }
  })

  effect$(() => {
    if ($get(open)) {
      showPopover(element, $get(anchor))
    } else {
      hidePopover(element, () => $shown(false))
    }

    $shown(element.matches(':popover-open'))
  })

  // Taken out of the page open, it would take focus along. It is watched no more by then, as focus
  // that goes back is not one that leaves it
  effect$(() => () => leavePopover(element))

  return (
    div({
      class: [styles.root, className],
      // A press on its padding or its words leaves focus in it, and on an iPhone presses no link beside it
      tabIndex: -1,
      ...props,
      ref: [
        (target) => {
          if (target) {
            element = target
          }
        },
        ref
      ],
      popover: 'manual',
      onToggle(event) {
        onToggle?.(event)

        if (event.newState === 'closed') {
          onClose?.(event)
        }
      }
    })(
      if_($shown)(() => fragment(...children))
    )
  )
})
