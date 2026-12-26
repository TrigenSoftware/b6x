import type { ReactNode } from 'react'
import clsx from 'clsx'
import styles from '@b6x/common/components/FilePicker/FilePicker.module.css'
import {
  type FileInputProps,
  FileInput
} from '../FileInput/index.ts'

export interface FilePickerProps extends FileInputProps {
  /**
   * What the application says of the files, "Choose a photo, or drop it here". Nothing in it is pressed.
   */
  children: ReactNode
}

/**
 * Files that a person chooses or drops, in the words of the application: those of the browser cannot be
 * changed. A `FileInput` lies over them unseen, so all of the whole is pressed and takes a drop. The
 * class, `style` and `hidden` go to the whole, and everything else, `ref` too, to the input. The words
 * are its label.
 */
export function FilePicker({
  className,
  style,
  hidden,
  children,
  ...props
}: FilePickerProps) {
  return (
    <label
      className={clsx(styles.root, className)}
      style={style}
      hidden={hidden}
    >
      {children}
      <FileInput
        // Its tooltip would say the words of the browser
        title=''
        {...props}
      />
    </label>
  )
}
