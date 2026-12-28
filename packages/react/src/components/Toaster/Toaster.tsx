import {
  type JSX,
  type ComponentPropsWithRef,
  type ElementType,
  type MouseEvent,
  createContext,
  use,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import {
  type ToastWay,
  hideToast,
  leaveToast,
  showToaster,
  watchToast
} from '@b6x/common/components/Toaster'
import styles from '@b6x/common/components/Toaster/Toaster.module.css'

const ToasterDurationContext = /* @__PURE__ */ createContext<number | undefined>(undefined)
const ToastContext = /* @__PURE__ */ createContext<((way: ToastWay) => void) | null>(null)

export interface ToasterProps extends Omit<ComponentPropsWithRef<'section'>, 'popover'> {
  /**
   * How long each toast in it stays, in milliseconds, unless the toast has a `duration` of its own. Left
   * out, they stay until a person sends them away.
   */
  duration?: number
}

/**
 * The place of the messages that come over the page by themselves, such as "Saved": its children are
 * `Toast`s, and its owner has the list of them. Render it without any too: assistive technologies read
 * each as it comes, since the place was there before it. It stands over everything in the page, out of the
 * way of a press between the toasts, and `inset` puts it where it belongs. Under a dialog it is out of
 * reach, and its toasts are not read: one that has something to say while it is open has a `Toaster` in it.
 * Give it a name, `aria-label`.
 */
export function Toaster({
  ref,
  className,
  duration,
  children,
  ...props
}: ToasterProps) {
  const rootRef = useRef<HTMLElement>(null)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  useLayoutEffect(() => showToaster(rootRef.current!), [])

  return (
    <section
      className={clsx(styles.root, className)}
      aria-live='polite'
      {...props}
      ref={rootRef}
      popover='manual'
    >
      <ToasterDurationContext value={duration}>
        {children}
      </ToasterDurationContext>
    </section>
  )
}

export interface ToastProps extends Omit<ComponentPropsWithRef<'div'>, 'onClose'> {
  /**
   * How long it stays, in milliseconds. The time waits while a mouse or focus is in any of the toasts, and
   * while nobody sees the page, and starts anew as the words of the toast change. Left out, it stays for as
   * long as its `Toaster` says. One with something to press, or with bad news, takes `Infinity`: it stays
   * until a person sends it away.
   */
  duration?: number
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
export function Toast({
  ref,
  className,
  duration,
  onClose,
  children,
  ...props
}: ToastProps) {
  const toasterDuration = use(ToasterDurationContext)
  const time = duration ?? toasterDuration
  const rootRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const hide = useCallback((way: ToastWay) => {
    hideToast(rootRef.current!, way, () => onCloseRef.current())
  }, [])

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  // Not an Effect Event, as only an effect may call one: a press of a `ToastButton` leads here too
  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => watchToast(rootRef.current!, hide, time), [hide, time])

  // Its owner may take it out of the page at any time, and it would take focus along
  useLayoutEffect(() => {
    const toast = rootRef.current!

    return () => leaveToast(toast)
  }, [])

  return (
    <div
      className={clsx(styles.toast, className)}
      tabIndex={-1}
      {...props}
      ref={rootRef}
    >
      <ToastContext value={hide}>
        {children}
      </ToastContext>
    </div>
  )
}

export type ToastButtonProps<T extends ElementType> = {
  as: T
} & Omit<ComponentPropsWithRef<T>, 'as'>

interface AnyButtonProps extends ComponentPropsWithRef<'button'> {
  as: ElementType
}

/**
 * A button of a `Toast`, the one given in `as`: what to do about the message, such as Undo, or its Close.
 * Pressed, it sends the toast away, unless its `onClick` prevents that.
 */
export function ToastButton<T extends ElementType>(props: ToastButtonProps<T>): JSX.Element

export function ToastButton({
  as: Component,
  onClick,
  children,
  ...props
}: AnyButtonProps) {
  const hide = use(ToastContext)!

  return (
    <Component
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)

        if (!event.defaultPrevented) {
          hide('')
        }
      }}
    >
      {children}
    </Component>
  )
}
