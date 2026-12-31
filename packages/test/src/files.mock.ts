/**
 * Put files together, as one choice or one drag holds them.
 * @param files - The files.
 * @returns What holds them.
 */
export function transferFiles(...files: File[]) {
  const dataTransfer = new DataTransfer()

  for (const file of files) {
    dataTransfer.items.add(file)
  }

  // Outside a real drag it is `none` whatever is written to it
  Object.defineProperty(dataTransfer, 'dropEffect', {
    value: 'none',
    writable: true
  })

  return dataTransfer
}

/**
 * Make an event of a drag.
 * @param type - `dragenter`, `dragover`, `dragleave` or `drop`.
 * @param dataTransfer - What is dragged.
 * @returns The event.
 */
export function createDrag(type: string, dataTransfer: DataTransfer) {
  return new DragEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    dataTransfer
  })
}
