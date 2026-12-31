import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  input
} from 'nanoviews'
import { unlessPrevented } from '@b6x/common'
import {
  chooseFiles,
  dragFiles,
  dropFiles,
  startChoice
} from '@b6x/common/components/FileInput'
import styles from '@b6x/common/components/FileInput/FileInput.module.css'
import {
  type BusyProps,
  isBusy,
  onBusy
} from '../../shared/busy.ts'

export interface FileInputProps extends Omit<Attributes<'input'>, 'type' | 'value' | 'defaultValue' | 'readOnly' | 'onInput' | keyof BusyProps>, BusyProps {
  /**
   * The most a file may weigh, in bytes.
   */
  maxSize?: Signalish<number | undefined>
  /**
   * Told of the files that are not taken: those over `maxSize`, and those dropped that are not in
   * `accept`. With `multiple` the others are taken, and `onChange` hears of them first. They come here
   * after the refused ones.
   */
  onRefuse?(refused: File[], taken: File[]): void
}

/**
 * Files that a person chooses or drops. What is refused is refused at once: the files chosen before stay,
 * and `onChange` hears of nothing. A file chosen again is a change too. While `busy` it refuses a press
 * and a drop, and keeps focus and its Tab stop. Files dragged over it make it `data-dragover`.
 */
export const FileInput = /* @__PURE__ */ component$(({
  class: className,
  maxSize,
  busy,
  disabled,
  onRefuse,
  onClickCapture,
  onClick,
  onChange,
  onDragOver,
  onDrop,
  ...props
}: FileInputProps) => {
  const $busy = isBusy(busy, disabled)

  return (
    input({
      class: [styles.root, className],
      disabled,
      ...props,
      type: 'file',
      onClickCapture: onBusy($busy, onClickCapture),
      onClick: unlessPrevented(onClick, event => startChoice(event.currentTarget)),
      onChange(event) {
        chooseFiles(event.currentTarget, event, $busy(), $get(maxSize), onChange, onRefuse)
      },
      onDragOver: unlessPrevented(onDragOver, event => dragFiles(event.currentTarget, event, $busy())),
      onDrop(event) {
        onDrop?.(event)
        dropFiles(event.currentTarget, event)
      },
      'aria-disabled': $busy
    })
  )
})
