import type {
  KeyboardEvent,
  MouseEvent,
  ReactNode
} from 'react'
import {
  openCalendar,
  pressDateKey
} from '@b6x/common/components/DatePicker'
import clsx from 'clsx'
import styles from '@b6x/common/components/DatePicker/DatePicker.module.css'
import {
  type DateInputProps,
  DateInput
} from '../DateInput/index.ts'

export interface DatePickerProps extends Omit<DateInputProps, 'type'> {
  /**
   * The day in words, "Today".
   */
  children: ReactNode
}

/**
 * A day in the words of the application, such as "Today", for one that is nearly always the day it
 * starts on. A `DateInput` lies over them unseen: a press, Enter or Space opens the calendar of the
 * browser or the phone, and the arrows move the day, by one or by a week. The class, `style` and
 * `hidden` go to the whole, and everything else, `ref` too, to the field. The words are told of the same
 * day by whoever renders them. A phone lets a day outside `min` and `max` be chosen, so the application
 * checks it.
 */
export function DatePicker({
  className,
  style,
  hidden,
  onClick,
  onKeyDown,
  children,
  ...props
}: DatePickerProps) {
  const onClickCallback = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event)

    if (!event.defaultPrevented) {
      openCalendar(event.currentTarget)
    }
  }
  const onKeyDownCallback = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    pressDateKey(event.currentTarget, event)
  }

  return (
    <span
      className={clsx(styles.root, className)}
      style={style}
      hidden={hidden}
    >
      {children}
      <DateInput
        {...props}
        onClick={onClickCallback}
        onKeyDown={onKeyDownCallback}
      />
    </span>
  )
}
