import {
  type Signalish,
  $get,
  signal
} from 'nanoviews/store'
import {
  type Attributes,
  type Children,
  type ComponentInstance,
  type PolymorphicTarget,
  type PropsOf,
  component$,
  dialog,
  div,
  effect$,
  fragment,
  if_
} from 'nanoviews'
import {
  askDialog,
  cancelDialog,
  closeDialog,
  focusDialog,
  hideDialog,
  isOnBackdrop,
  showDialog,
  watchHandle
} from '@b6x/common/components/Dialog'
import styles from '@b6x/common/components/Dialog/Dialog.module.css'

export interface DialogProps extends Omit<Attributes<'dialog'>, 'open' | 'closedBy' | 'autoFocus'> {
  /**
   * Whether it is open. One that closes itself while this stays `true` comes back.
   */
  open: Signalish<boolean>
  /**
   * What closes it besides its owner: `closerequest`, the default, is Escape and the back gesture,
   * `any` is a press on the backdrop too, and `none` is nothing, as while a save that cannot be
   * called back is in flight.
   */
  closedBy?: Signalish<'any' | 'closerequest' | 'none' | undefined>
  /**
   * Focus starts on the dialog itself. Without it, on the control with `autoFocus`, or else on the
   * first one, and under a finger on the dialog, so that a field does not raise the keyboard.
   */
  autoFocus?: Signalish<boolean | undefined>
  /**
   * Set while it leaves, for its motion. After a pull it is `pulled`, and the dialog goes on down.
   */
  'data-hiding'?: never
}

/**
 * A modal dialog: the native `<dialog>` with its `open` in the hands of its owner. The page behind it
 * is out of reach and does not scroll, and focus goes back to what opened it, though under a finger
 * not to a field, which would raise the on-screen keyboard. As it closes, however it does, it first
 * leaves: it is still open, with `data-hiding`, until the transitions that the application puts on
 * that have run. `onCancel` hears that it is asked to close, and may prevent it; `onClose` hears
 * that it has closed, its way out included. Its contents are there only while it is, and mount into
 * an open dialog. Give it a name, `aria-labelledby` or `aria-label`.
 */
export const Dialog = /* @__PURE__ */ component$(({
  class: className,
  ref,
  open,
  closedBy,
  autoFocus,
  onCancel,
  onClose,
  onMouseDown,
  onClick,
  ...props
}: DialogProps, children) => {
  let element: HTMLDialogElement
  let backdrop = false
  const $shown = signal(false)
  const isRefused = () => $get(closedBy) === 'none'
  const sync = () => {
    if ($get(open)) {
      showDialog(element)
    } else {
      hideDialog(element)
    }

    $shown(element.open)
  }

  // Before `sync`, to be listening as it opens the dialog: the contents, which have listened since
  // before that, mount first and take focus themselves if they want it
  effect$(() => {
    if ($shown() && !$get(autoFocus)) {
      focusDialog(element)
    }
  })

  effect$(sync)

  // Taken out of the page open, it would take focus along
  effect$(() => () => closeDialog(element))

  return (
    dialog({
      class: [styles.root, className],
      ...props,
      ref: [
        (target) => {
          if (target) {
            element = target
          }
        },
        ref
      ],
      closedBy: () => (isRefused() ? 'none' : undefined),
      onCancel(event) {
        cancelDialog(element, event, isRefused(), onCancel)
      },
      onClose(event) {
        // The event of one taken out of the page open comes when it has gone, and its owner with it.
        // One that finds the dialog open is late: it has been opened again since
        if (element.isConnected && !element.open) {
          onClose?.(event)
          // One that closed itself while its owner keeps it open comes back
          sync()
        }
      },
      onMouseDown(event) {
        onMouseDown?.(event)
        backdrop = isOnBackdrop(element, event)
      },
      onClick(event) {
        onClick?.(event)

        // Not the end of a selection dragged out of the dialog, nor the second press of a double one
        // on what opened it. The browser's own `any` takes the latter, and Safari has none
        if ($get(closedBy) === 'any' && backdrop && isOnBackdrop(element, event) && event.detail < 2) {
          askDialog(element)
        }
      }
    })(
      if_($shown)(() => fragment(...children))
    )
  )
})

export interface DialogHeaderProps extends Attributes<'div'> {
  /**
   * What the dialog finds it by.
   */
  'data-part'?: never
}

/**
 * What stands over the contents of a `Dialog`, such as its title and a Close. Focus starts below it, and in
 * it only where there is no control below.
 */
export const DialogHeader = /* @__PURE__ */ component$((props: DialogHeaderProps, children) => (
  div({
    ...props,
    'data-part': 'header'
  })(
    ...children
  )
))

export type DialogCloseButtonProps<T extends PolymorphicTarget> = {
  as: T
} & Omit<PropsOf<T>, 'as'>

interface AnyButtonProps extends Attributes<'button'> {
  as(props: Attributes<'button'>): ComponentInstance
}

/**
 * A button of a `Dialog`, the one given in `as`, that asks it to close: Close or Cancel. Pressed, it does what
 * Escape does, unless its `onClick` prevents that: `onCancel` of the dialog comes first, and may prevent it too.
 */
export const DialogCloseButton = /* @__PURE__ */ component$(({
  as,
  onClick,
  ...props
}: AnyButtonProps, children: Children) => (
  as({
    ...props,
    onClick(event) {
      onClick?.(event)

      if (!event.defaultPrevented) {
        askDialog(event.currentTarget)
      }
    }
  })(
    ...children
  )
)) as <T extends PolymorphicTarget>(props: DialogCloseButtonProps<T>) => ReturnType<T>

export interface DialogHandleProps extends Attributes<'div'> {}

/**
 * The handle of a sheet: with it in a `Dialog`, a finger pulls the dialog down, by anything in it that
 * does not take the finger itself, as a list that still scrolls up does. Let go of far down or with a
 * flick, the dialog is asked to close, as by Escape, and with that prevented it goes back. With the
 * handle hidden, as on a wide screen, the dialog is not pulled. Not everyone can drag: give the dialog a
 * button that closes it too.
 */
export const DialogHandle = /* @__PURE__ */ component$(({
  ref,
  ...props
}: DialogHandleProps, children) => {
  let root: HTMLElement

  effect$(() => watchHandle(root))

  return (
    div({
      ...props,
      ref: [
        (target) => {
          if (target) {
            root = target
          }
        },
        ref
      ]
    })(
      ...children
    )
  )
})
