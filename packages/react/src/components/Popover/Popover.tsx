import {
  type ComponentPropsWithRef,
  type RefObject,
  type ToggleEvent,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState
} from 'react'
import clsx from 'clsx'
import {
  hidePopover,
  leavePopover,
  showPopover,
  watchPopover
} from '@b6x/common/components/Popover'
import styles from '@b6x/common/components/Popover/Popover.module.css'
import { useSharedRef } from '../../shared/hooks.ts'

export interface PopoverProps extends Omit<ComponentPropsWithRef<'div'>, 'popover' | 'inert' | 'onCancel' | 'onClose'> {
  /**
   * Whether it is open. Only its owner closes it.
   */
  open: boolean
  /**
   * What it stands by, such as the button that opens it.
   */
  anchor: RefObject<HTMLElement | null>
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
  onClose?(event: ToggleEvent<HTMLDivElement>): void
}

/**
 * What opens over the page at its anchor and leaves the page in reach: the native popover with its
 * `open` in the hands of its owner. As it closes, it first leaves: it is still over the page, with
 * `data-hiding`, until the transitions that the application puts on that have run. Focus that was in
 * it goes back to what had it, or else to the anchor, and under a finger to no field, which would
 * raise the on-screen keyboard. Its contents are there only while it is. It stands under its anchor,
 * from the start of it, or where there is room, and `position-area` puts it elsewhere.
 */
export function Popover({
  ref,
  className,
  open,
  anchor,
  onOpen,
  onCancel,
  onClose,
  onToggle,
  children,
  ...props
}: PopoverProps) {
  const popoverRef = useSharedRef(ref)
  const [shown, setShown] = useState(false)
  // With nobody to hear, Escape is not taken from the others
  const watched = open && Boolean(onCancel)
  const onOpenCallback = useEffectEvent(() => onOpen?.(popoverRef.current!))
  const onCancelCallback = useEffectEvent((event: Event) => onCancel?.(event))

  useLayoutEffect(() => {
    if (watched) {
      return watchPopover(popoverRef.current!, () => anchor.current, onCancelCallback)
    }
  }, [popoverRef, watched, anchor])

  useLayoutEffect(() => {
    const popover = popoverRef.current!

    if (open) {
      showPopover(popover, anchor.current)
    } else {
      hidePopover(popover, () => setShown(false))
    }

    setShown(popover.matches(':popover-open'))
  }, [popoverRef, open, anchor])

  // The contents come a render after it opens. As it turns back they are there, and no `toggle` tells of that
  useLayoutEffect(() => {
    if (open && shown) {
      onOpenCallback()
    }
  }, [open, shown])

  // After each render, as a ref tells of no change. An anchor that comes after it in the page, or is around it, had
  // no element in the layout effect of their first render, and one may become another element, such as a link
  useEffect(() => {
    if (open) {
      showPopover(popoverRef.current!, anchor.current)
    }
  })

  // Taken out of the page open, it would take focus along. It is watched no more by then, as focus
  // that goes back is not one that leaves it
  useLayoutEffect(() => {
    const popover = popoverRef.current!

    return () => leavePopover(popover)
  }, [popoverRef])

  return (
    <div
      className={clsx(styles.root, className)}
      // A press on its padding or its words leaves focus in it, and on an iPhone presses no link beside it
      tabIndex={-1}
      {...props}
      ref={popoverRef}
      popover='manual'
      onToggle={(event) => {
        onToggle?.(event)

        // In React the event of a popover or of a `<details>` inside this one comes here too
        if (event.target === event.currentTarget && event.newState === 'closed') {
          onClose?.(event)
        }
      }}
    >
      {shown && children}
    </div>
  )
}
