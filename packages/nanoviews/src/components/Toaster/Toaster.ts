import {
  type Signalish,
  $get,
  inject,
  provide
} from 'nanoviews/store'
import {
  type Attributes,
  type Children,
  type ComponentInstance,
  type PolymorphicTarget,
  type PropsOf,
  component$,
  context$,
  div,
  effect$,
  section
} from 'nanoviews'
import {
  type ToastWay,
  hideToast,
  leaveToast,
  showToaster,
  watchToast
} from '@b6x/common/components/Toaster'
import styles from '@b6x/common/components/Toaster/Toaster.module.css'

function ToasterDuration$(): Signalish<number | undefined> {
  return undefined
}

// Sends the toast away
function HideToast$(): ((way: ToastWay) => void) | undefined {
  return undefined
}

export interface ToasterProps extends Omit<Attributes<'section'>, 'popover'> {
  /**
   * How long each toast in it stays, in milliseconds, unless the toast has a `duration` of its own. Left
   * out, they stay until a person sends them away.
   */
  duration?: Signalish<number | undefined>
}

/**
 * The place of the messages that come over the page by themselves, such as "Saved": its children are
 * `Toast`s, and its owner has the list of them. Render it without any too: assistive technologies read
 * each as it comes, since the place was there before it. It stands over everything in the page, out of the
 * way of a press between the toasts, and `inset` puts it where it belongs. Under a dialog it is out of
 * reach, and its toasts are not read: one that has something to say while it is open has a `Toaster` in it.
 * Give it a name, `aria-label`.
 */
export const Toaster = /* @__PURE__ */ component$(({
  class: className,
  ref,
  duration,
  ...props
}: ToasterProps, children) => {
  let root: HTMLElement

  effect$(() => showToaster(root))

  return (
    context$(
      provide(ToasterDuration$, duration)
    )(
      section({
        class: [styles.root, className],
        'aria-live': 'polite',
        ...props,
        ref: [
          (target) => {
            if (target) {
              root = target
            }
          },
          ref
        ],
        popover: 'manual'
      })(
        ...children
      )
    )
  )
})

export interface ToastProps extends Attributes<'div'> {
  /**
   * How long it stays, in milliseconds. The time waits while a mouse or focus is in any of the toasts, and
   * while nobody sees the page, and starts anew as the words of the toast change. Left out, it stays for as
   * long as its `Toaster` says. One with something to press, or with bad news, takes `Infinity`: it stays
   * until a person sends it away.
   */
  duration?: Signalish<number | undefined>
  /**
   * Set while it leaves, for its motion: `left` or `right` after a finger has pulled it aside, and it goes
   * on that way.
   */
  'data-hiding'?: never
  /**
   * It has left, its way out included: its owner takes it out of the list.
   */
  onClose(): void
}

/**
 * One message in a `Toaster`. It leaves once its time is out, at a press of a `ToastButton` in it, or as
 * a finger flicks it aside, and first plays the transitions that the application puts on `data-hiding`.
 * Focus in it goes on to the next one, and from the last back to where it was. One that cannot wait for
 * what is being read has `role='alert'`.
 */
export const Toast = /* @__PURE__ */ component$(({
  class: className,
  ref,
  duration,
  onClose,
  ...props
}: ToastProps, children) => {
  const toasterDuration = inject(ToasterDuration$)
  let toast: HTMLElement
  const hide = (way: ToastWay) => hideToast(toast, way, onClose)

  effect$(() => watchToast(toast, hide, $get(duration) ?? $get(toasterDuration)))

  // Its owner may take it out of the page at any time, and it would take focus along
  effect$(() => () => leaveToast(toast))

  return (
    context$(
      provide(HideToast$, hide)
    )(
      div({
        class: [styles.toast, className],
        tabIndex: -1,
        ...props,
        ref: [
          (target) => {
            if (target) {
              toast = target
            }
          },
          ref
        ]
      })(
        ...children
      )
    )
  )
})

export type ToastButtonProps<T extends PolymorphicTarget> = {
  as: T
} & Omit<PropsOf<T>, 'as'>

interface AnyButtonProps extends Attributes<'button'> {
  as(props: Attributes<'button'>): ComponentInstance
}

/**
 * A button of a `Toast`, the one given in `as`: what to do about the message, such as Undo, or its Close.
 * Pressed, it sends the toast away, unless its `onClick` prevents that.
 */
export const ToastButton = /* @__PURE__ */ component$(({
  as,
  onClick,
  ...props
}: AnyButtonProps, children: Children) => {
  const hide = inject(HideToast$)!

  return (
    as({
      ...props,
      onClick(event) {
        onClick?.(event)

        if (!event.defaultPrevented) {
          hide('')
        }
      }
    })(
      ...children
    )
  )
}) as <T extends PolymorphicTarget>(props: ToastButtonProps<T>) => ReturnType<T>
