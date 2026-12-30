import { isFileDrag } from '../../events.ts'
import {
  type FilesDragEvent,
  dragFiles,
  dropFiles
} from '../FileInput/fileInput.ts'

/**
 * What a drag of files over a zone needs of its event: a DOM event and a React one both have it.
 */
export interface ZoneDragEvent extends FilesDragEvent {
  target: EventTarget | null
  currentTarget: EventTarget | null
}

// The element of a zone that is dragged over
let over: EventTarget | null = null

function leave(zone: Element) {
  zone.removeAttribute('data-dragover')
  // Or it would be kept, and the page it was in with it
  over = null
}

function onDragLeave({ target, currentTarget }: Event) {
  // From one element of the zone to another the browser tells first of the one that comes
  if (target === over) {
    leave(currentTarget as Element)
  }
}

/**
 * Answer files dragged over a zone as its input does, and say by `data-dragover` on the zone that they are
 * there.
 * @param input - The input that takes them. Without one the zone is a place like any other.
 * @param event - The `dragenter`, which the browser goes by as they come from one element of the zone to
 * another, or the `dragover`.
 */
export function dragToInput(input: HTMLInputElement | null, event: ZoneDragEvent) {
  if (input) {
    const zone = event.currentTarget as Element

    over = event.target
    dragFiles(input, event, input.ariaDisabled === 'true', zone)
    zone.addEventListener('dragleave', onDragLeave)
  }
}

/**
 * Give an input the files dropped on its zone. A text dropped into a field of the zone is left to that.
 * @param input - The input that takes them.
 * @param event - The `drop`.
 */
export function dropToInput(input: HTMLInputElement | null, event: ZoneDragEvent) {
  leave(event.currentTarget as Element)

  if (input && isFileDrag(event)) {
    dropFiles(input, event)
  }
}
