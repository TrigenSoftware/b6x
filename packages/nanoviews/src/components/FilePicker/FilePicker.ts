import {
  component$,
  label
} from 'nanoviews'
import styles from '@b6x/common/components/FilePicker/FilePicker.module.css'
import {
  type FileInputProps,
  FileInput
} from '../FileInput/index.ts'

export interface FilePickerProps extends FileInputProps {}

/**
 * Files that a person chooses or drops, in the words of the application: those of the browser cannot be
 * changed. A `FileInput` lies over them unseen, so all of the whole is pressed and takes a drop. The
 * class, `style` and `hidden` go to the whole, and everything else, `ref` too, to the input. The words
 * are its label.
 */
export const FilePicker = /* @__PURE__ */ component$(({
  class: className,
  style,
  hidden,
  ...props
}: FilePickerProps, children) => (
  label({
    class: [styles.root, className],
    style,
    hidden
  })(
    ...children,
    FileInput({
      // Its tooltip would say the words of the browser
      title: '',
      ...props
    })
  )
))
