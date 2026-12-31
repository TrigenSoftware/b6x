import {
  type JSX,
  type ComponentPropsWithRef,
  type ElementType,
  type SyntheticEvent,
  useLayoutEffect,
  useReducer,
  useRef,
  useState
} from 'react'
import clsx from 'clsx'
import {
  requestClose,
  unlessPrevented
} from '@b6x/common'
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
import type { AsElementProps } from '../../shared/types.ts'
import { useSharedRef } from '../../shared/hooks.ts'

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
   * first one: under a finger only if that is a checked radio, so that a field does not raise the keyboard.
   */
  autoFocus?: boolean
  /**
   * Set while it leaves, for its motion. After a pull it is `pulled`, and the dialog goes on down.
   */
  'data-hiding'?: never
  /**
   * It is asked to close, by Escape, the back gesture, a press on the backdrop, a pull or a breakpoint
   * that hides what it stands in: prevented, it stays.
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
  closedby,
  autoFocus,
  onCancel,
  onClose,
  onMouseDown,
  onClick,
  onSubmit,
  children,
  ...props
}: DialogProps) {
  const dialogRef = useSharedRef(ref)
  const backdropRef = useRef(false)
  const [shown, setShown] = useState(false)
  const [closes, onClosed] = useReducer((count: number) => count + 1, 0)

  // After every close too: one that closed itself while its owner keeps it open comes back
  useLayoutEffect(() => {
    const dialog = dialogRef.current!

    if (open) {
      showDialog(dialog)
    } else {
      hideDialog(dialog)
    }

    setShown(dialog.open)
  }, [dialogRef, open, closes])

  useLayoutEffect(() => {
    if (shown && !autoFocus) {
      focusDialog(dialogRef.current!)
    }
  }, [dialogRef, shown, autoFocus])

  // Taken out of the page open, it would take focus along
  useLayoutEffect(() => {
    const dialog = dialogRef.current!

    return () => closeDialog(dialog)
  }, [dialogRef])

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a press on the backdrop closes it, and so does Escape
    <dialog
      className={clsx(styles.root, className)}
      {...props}
      ref={dialogRef}
      closedby={closedby === 'none' ? closedby : undefined}
      onCancel={event => cancelDialog(event.currentTarget, event, closedby === 'none', onCancel)}
      onClose={(event) => {
        const { currentTarget: dialog } = event

        // In React the event of a dialog inside this one comes here too. One that finds the dialog open
        // is late: it has been opened again since
        if (event.target === dialog && !dialog.open) {
          onClose?.(event)
          onClosed()
        }
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        backdropRef.current = isOnBackdrop(event.currentTarget, event)
      }}
      // oxlint-disable-next-line react/refs -- it is read as the dialog is pressed, and not in the render
      onClick={unlessPrevented(onClick, (event) => {
        // Not the end of a selection dragged out of the dialog, nor the second press of a double one on
        // what opened it. The browser's own `any` takes the latter, and Safari has none
        if (closedby === 'any' && backdropRef.current && isOnBackdrop(event.currentTarget, event) && event.detail < 2) {
          requestClose(event.currentTarget)
        }
      })}
      onSubmit={unlessPrevented(onSubmit, event => submitDialog(event.currentTarget, event))}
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

export type DialogCloseButtonProps<T extends ElementType> = AsElementProps<T, {
  as: T
}>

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
}: DialogCloseButtonProps<'button'>) {
  return (
    <Component
      {...props}
      onClick={unlessPrevented(onClick, event => requestClose(event.currentTarget))}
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
  const rootRef = useSharedRef(ref)

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => watchHandle(rootRef.current!), [rootRef])

  return (
    <div
      {...props}
      ref={rootRef}
    >
      {children}
    </div>
  )
}
