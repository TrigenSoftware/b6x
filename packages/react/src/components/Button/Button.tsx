import type {
  JSX,
  ElementType,
  ReactNode
} from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/Button/Button.module.css'
import type { AsElementProps } from '../../shared/types.ts'
import {
  type BusyProps,
  isBusy,
  onBusy
} from '../../shared/busy.ts'

interface BaseButtonProps extends BusyProps {
  /**
   * What stands before its words, such as an icon. A stylesheet finds it by `[data-part=start]`.
   */
  start?: ReactNode
  /**
   * What stands after its words. A stylesheet finds it by `[data-part=end]`.
   */
  end?: ReactNode
}

/**
 * With own props of a component that renders a `Button`, `P`.
 */
export type ButtonProps<T extends ElementType = 'button', P = object> = AsElementProps<T, BaseButtonProps & P>

/**
 * A button that submits no form unless its `type` says so, or with `as` a link styled as one.
 * While `busy` it refuses a click, which Enter, Space and the implicit submit of a form raise too,
 * a middle click, which would open a link in a new tab, and the focus a press would give it: the
 * second press of a double one leaves focus where the first sent it.
 */
export function Button<T extends ElementType = 'button'>(props: ButtonProps<T>): JSX.Element
// The last overload is the one that the types of a component that renders this one in `as` read
export function Button(props: ButtonProps): JSX.Element

export function Button({
  className,
  as: Component = 'button',
  type = Component === 'button' ? 'button' : undefined,
  busy: busyProp,
  disabled,
  start,
  end,
  onMouseDownCapture,
  onClickCapture,
  onAuxClickCapture,
  children,
  ...props
}: ButtonProps) {
  const busy = isBusy(busyProp, disabled)

  return (
    <Component
      className={clsx(styles.root, className)}
      type={type}
      disabled={disabled}
      {...props}
      onMouseDownCapture={onBusy(busy, onMouseDownCapture)}
      onClickCapture={onBusy(busy, onClickCapture)}
      onAuxClickCapture={onBusy(busy, onAuxClickCapture)}
      aria-disabled={busy}
    >
      {start && (
        <span data-part='start'>
          {start}
        </span>
      )}
      {children}
      {end && (
        <span data-part='end'>
          {end}
        </span>
      )}
    </Component>
  )
}
