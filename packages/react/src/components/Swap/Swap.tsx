import type {
  ComponentPropsWithRef,
  ReactElement
} from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/Swap/Swap.module.css'

export interface SwapProps extends ComponentPropsWithRef<'div'> {
  /**
   * A `SwapPlaceholder`, and then the contents, one element, or nothing until they are there.
   */
  children: [
    placeholder: ReactElement,
    contents: ReactElement | false | null | undefined
  ]
}

/**
 * Contents and what stands in for them in one place, as large as the larger of the two: as one gives way to
 * the other, what is under them stays where it is.
 */
export function Swap({
  className,
  children,
  ...props
}: SwapProps) {
  return (
    <div
      className={clsx(styles.root, className)}
      {...props}
    >
      {children}
    </div>
  )
}

export interface SwapPlaceholderProps extends ComponentPropsWithRef<'div'> {}

/**
 * What stands in for the contents of a `Swap` until they come, such as their shape in grey. From then on it
 * keeps its room, unseen and out of reach.
 */
export function SwapPlaceholder({
  className,
  children,
  ...props
}: SwapPlaceholderProps) {
  return (
    <div
      className={clsx(styles.placeholder, className)}
      {...props}
    >
      {children}
    </div>
  )
}
