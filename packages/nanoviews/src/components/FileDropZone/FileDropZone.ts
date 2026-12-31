import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  div
} from 'nanoviews'
import { unlessPrevented } from '@b6x/common'
import {
  dragToInput,
  dropToInput
} from '@b6x/common/components/FileDropZone'

export interface FileDropZoneProps extends Attributes<'div'> {
  /**
   * The field that takes what is dropped, by its own `accept` and `maxSize`: a `FilePicker` in the zone,
   * or a `FileInput` that is `hidden` and that a button opens. While it is `busy` or `disabled`, the zone
   * takes nothing.
   */
  input: Signalish<HTMLInputElement | null>
}

/**
 * A place that takes files for a field, such as a frame with a photo and its buttons, or a whole form. A
 * drop anywhere in it is a choice of that field, which tells of it by its own `onChange` and `onRefuse`.
 * What stands in the zone is pressed as anywhere, and another field in it takes what is dropped on that.
 * Files dragged over it make it `data-dragover`.
 */
export const FileDropZone = /* @__PURE__ */ component$(({
  input,
  onDragEnter,
  onDragOver,
  onDrop,
  ...props
}: FileDropZoneProps, children) => (
  div({
    ...props,
    onDragEnter: unlessPrevented(onDragEnter, event => dragToInput($get(input), event)),
    onDragOver: unlessPrevented(onDragOver, event => dragToInput($get(input), event)),
    onDrop(event) {
      onDrop?.(event)
      dropToInput($get(input), event)
    }
  })(
    ...children
  )
))
