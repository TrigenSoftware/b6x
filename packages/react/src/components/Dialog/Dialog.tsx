import {
  type JSX,
  type ComponentPropsWithRef,
  type ElementType,
  type MouseEvent,
  type SyntheticEvent,
  useImperativeHandle,
  useLayoutEffect,
  useReducer,
  useRef,
  useState
} from 'react'
import clsx from 'clsx'
import { requestClose } from '@b6x/common'
import {
  cancelDialog,
  closeDialog,
  focusDialog,
  hideDialog,
  isOnBackdrop,
  showDialog,
  submitDialog,
  watchHandle
} from '@b6x/common/components/Dialog'
import styles from '@b6x/common/components/Dialog/Dialog.module.css'

export interface DialogProps extends Omit<ComponentPropsWithRef<'dialog'>, 'open' | 'closedby' | 'autoFocus'> {
  /**
   * Whether it is open. One that closes itself while this stays `true` comes back.
   */
  open: boolean
  /**
   * What closes it besides its owner: `closerequest`, the default, is Escape and the back gesture,
   * `any` is a press on the backdrop too, and `none` is nothing, as while a save that cannot be
   * called back is in flight.
   */
  closedby?: 'any' | 'closerequest' | 'none'
  /**
   * Focus starts on the dialog itself. Without it, on the control with `autoFocus`, or else on the
   * first one, and under a finger on the dialog, so that a field does not raise the keyboard.
   */
  autoFocus?: boolean
  /**
   * Set while it leaves, for its motion. After a pull it is `pulled`, and the dialog goes on down.
   */
  'data-hiding'?: never
  /**
   * It is asked to close, by Escape, the back gesture, a press on the backdrop or a pull: prevented,
   * it stays.
   */
  onCancel?(event: SyntheticEvent<HTMLDialogElement>): void
  /**
   * It has closed, its way out included, whoever closed it, and focus is back with its opener.
   */
  onClose?(event: SyntheticEvent<HTMLDialogElement>): void
}

/**
 * A modal dialog: the native `<dialog>` with its `open` in the hands of its owner. The page behind it
 * is out of reach and does not scroll, and focus goes back to what opened it, though under a finger
 * not to a field, which would raise the on-screen keyboard. As it closes, however it does, it first
 * leaves: it is still open, with `data-hiding`, until the transitions that the application puts on
 * that have run. Its contents are there only while it is, and mount into an open dialog. Give it a
 * name, `aria-labelledby` or `aria-label`.
 */
export function Dialog({
  ref,
  className,
  open,
  closedby = 'closerequest',
  autoFocus,
  onCancel,
  onClose,
  onMouseDown,
  onClick,
  onSubmit,
  children,
  ...props
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const backdropRef = useRef(false)
  const [shown, setShown] = useState(false)
  const [closes, onClosed] = useReducer((count: number) => count + 1, 0)
  const onCloseCallback = (event: SyntheticEvent<HTMLDialogElement>) => {
    const { currentTarget: dialog } = event

    // In React the event of a dialog inside this one comes here too. One that finds the dialog open
    // is late: it has been opened again since
    if (event.target === dialog && !dialog.open) {
      onClose?.(event)
      onClosed()
    }
  }
  const onMouseDownCallback = (event: MouseEvent<HTMLDialogElement>) => {
    onMouseDown?.(event)
    backdropRef.current = isOnBackdrop(event.currentTarget, event)
  }
  const onClickCallback = (event: MouseEvent<HTMLDialogElement>) => {
    onClick?.(event)

    // Not the end of a selection dragged out of the dialog, nor the second press of a double one on
    // what opened it. The browser's own `any` takes the latter, and Safari has none
    if (closedby === 'any' && backdropRef.current && isOnBackdrop(event.currentTarget, event) && event.detail < 2) {
      requestClose(event.currentTarget)
    }
  }

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => dialogRef.current!, [])

  // After every close too: one that closed itself while its owner keeps it open comes back
  useLayoutEffect(() => {
    const dialog = dialogRef.current!

    if (open) {
      showDialog(dialog)
    } else {
      hideDialog(dialog)
    }

    setShown(dialog.open)
  }, [open, closes])

  useLayoutEffect(() => {
    if (shown && !autoFocus) {
      focusDialog(dialogRef.current!)
    }
  }, [shown, autoFocus])

  // Taken out of the page open, it would take focus along
  useLayoutEffect(() => {
    const dialog = dialogRef.current!

    return () => closeDialog(dialog)
  }, [])

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a press on the backdrop closes it, and so does Escape
    <dialog
      className={clsx(styles.root, className)}
      {...props}
      ref={dialogRef}
      closedby={closedby === 'none' ? closedby : undefined}
      onCancel={event => cancelDialog(event.currentTarget, event, closedby === 'none', onCancel)}
      onClose={onCloseCallback}
      onMouseDown={onMouseDownCallback}
      onClick={onClickCallback}
      onSubmit={(event) => {
        onSubmit?.(event)
        submitDialog(event.currentTarget, event)
      }}
    >
      {shown && children}
    </dialog>
  )
}

export interface DialogHeaderProps extends ComponentPropsWithRef<'div'> {
  /**
   * What the dialog finds it by.
   */
  'data-part'?: never
}

/**
 * What stands over the contents of a `Dialog`, such as its title and a Close. Focus starts below it, and in
 * it only where there is no control below.
 */
export function DialogHeader({
  children,
  ...props
}: DialogHeaderProps) {
  return (
    <div
      {...props}
      data-part='header'
    >
      {children}
    </div>
  )
}

export type DialogCloseButtonProps<T extends ElementType> = {
  as: T
} & Omit<ComponentPropsWithRef<T>, 'as'>

interface AnyButtonProps extends ComponentPropsWithRef<'button'> {
  as: ElementType
}

/**
 * A button of a `Dialog`, the one given in `as`, that asks it to close: Close or Cancel. Pressed, it does what
 * Escape does, unless its `onClick` prevents that: `onCancel` of the dialog comes first, and may prevent it too.
 */
export function DialogCloseButton<T extends ElementType>(props: DialogCloseButtonProps<T>): JSX.Element

export function DialogCloseButton({
  as: Component,
  onClick,
  children,
  ...props
}: AnyButtonProps) {
  return (
    <Component
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)

        if (!event.defaultPrevented) {
          requestClose(event.currentTarget)
        }
      }}
    >
      {children}
    </Component>
  )
}

export interface DialogHandleProps extends ComponentPropsWithRef<'div'> {}

/**
 * The handle of a sheet: with it in a `Dialog`, a finger pulls the dialog down, by anything in it that
 * does not take the finger itself, as a list that still scrolls up does. Let go of far down or with a
 * flick, the dialog is asked to close, as by Escape, and with that prevented it goes back. With the
 * handle hidden, as on a wide screen, the dialog is not pulled. Not everyone can drag: give the dialog a
 * button that closes it too.
 */
export function DialogHandle({
  ref,
  children,
  ...props
}: DialogHandleProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => watchHandle(rootRef.current!), [])

  return (
    <div
      {...props}
      ref={rootRef}
    >
      {children}
    </div>
  )
}
