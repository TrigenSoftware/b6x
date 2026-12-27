import type {
  JSX,
  ElementType,
  ReactNode
} from 'react'
import {
  keepFocus,
  keepFocusAround
} from '@b6x/common'
import clsx from 'clsx'
import styles from '@b6x/common/components/InputGroup/InputGroup.module.css'
import type { AsElementProps } from '../../shared/types.ts'

interface BaseInputGroupProps {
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

export type InputGroupProps<T extends ElementType = 'span'> = AsElementProps<T, BaseInputGroupProps>

/**
 * A control with something laid over its edges. The control is its only child and stays the field,
 * with its own look and states: a press on an icon lands in it, and a button takes its own. The room
 * for what lies there is the application's, a padding of the control. A press on a button leaves focus
 * in the control, and the keyboard takes it to the button. So one that goes away with what it acts on,
 * such as one that clears a search, gives focus to the control first.
 * With `as` it is a label: the words in it name the control, and a press on them leads into it. It holds
 * no button then, whose words would go into the name. Where the application lays words beside the
 * control, and not over it, a press on them takes no focus from it.
 */
export function InputGroup<T extends ElementType = 'span'>(props: InputGroupProps<T>): JSX.Element
// The last overload is the one that the types of a component that renders this one in `as` read
export function InputGroup(props: InputGroupProps): JSX.Element

export function InputGroup({
  className,
  as: Component = 'span',
  start,
  end,
  onMouseDown,
  children,
  ...props
}: InputGroupProps) {
  return (
    <Component
      className={clsx(styles.root, className)}
      {...props}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        keepFocusAround(event)
      }}
    >
      {start && (
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it only keeps focus when a button in it is pressed
        <span
          data-part='start'
          onMouseDown={keepFocus}
        >
          {start}
        </span>
      )}
      {children}
      {end && (
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it only keeps focus when a button in it is pressed
        <span
          data-part='end'
          onMouseDown={keepFocus}
        >
          {end}
        </span>
      )}
    </Component>
  )
}
