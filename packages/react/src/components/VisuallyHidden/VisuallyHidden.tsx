import type {
  JSX,
  ElementType
} from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/VisuallyHidden/VisuallyHidden.module.css'
import type { AsElementProps } from '../../shared/types.ts'

interface BaseVisuallyHiddenProps {
  /**
   * For words that go on from the visible ones before them, such as `, 2 plants` after `Next`. They
   * stay in the same line, where a box of its own is parted by a space: `Next , 2 plants`. Text
   * alone.
   */
  inline?: boolean
}

export type VisuallyHiddenProps<T extends ElementType = 'span'> = AsElementProps<T, BaseVisuallyHiddenProps>

/**
 * Words for assistive technologies alone. They take no room, and with `as` they are a label, a
 * heading or a `Status` that is heard and not seen.
 */
export function VisuallyHidden<T extends ElementType = 'span'>(props: VisuallyHiddenProps<T>): JSX.Element

export function VisuallyHidden({
  className,
  as: Component = 'span',
  inline,
  children,
  ...props
}: VisuallyHiddenProps) {
  return (
    <Component
      className={clsx(styles.root, inline && styles.inline, className)}
      {...props}
    >
      {children}
    </Component>
  )
}
