import type {
  ComponentPropsWithRef,
  ReactNode
} from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/InputGroup/InputGroup.module.css'

export interface InputGroupProps extends ComponentPropsWithRef<'span'> {
  /**
   * What lies over the start of the control, such as an icon. A stylesheet finds it by
   * `[data-part=start]`.
   */
  start?: ReactNode
  /**
   * What lies over the end of the control, such as a unit or a button that clears it. A stylesheet
   * finds it by `[data-part=end]`.
   */
  end?: ReactNode
}

/**
 * A control with something laid over its edges. The control is its only child and stays the field,
 * with its own look and states: a press on an icon lands in it, and a button takes its own. The room
 * for what lies there is the application's, a padding of the control. A button that goes away with
 * what it acts on, such as one that clears a search, gives focus to the control first.
 */
export function InputGroup({
  className,
  start,
  end,
  children,
  ...props
}: InputGroupProps) {
  return (
    <span
      className={clsx(styles.root, className)}
      {...props}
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
    </span>
  )
}
