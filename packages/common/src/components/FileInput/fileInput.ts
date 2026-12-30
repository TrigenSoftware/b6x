import type { RefusableEvent } from '../../events.types.ts'
import {
  isFileDrag,
  refuseEvent
} from '../../events.ts'

/**
 * What a drag of files over an input needs of its event: a DOM event and a React one both have it.
 */
export interface FilesDragEvent {
  dataTransfer: DataTransfer | null
  defaultPrevented: boolean
  preventDefault(): void
}

// What an input holds, or has held before the choice that is being made
let formers: WeakMap<HTMLInputElement, FileList> | undefined
// The one that a chooser is open for
let choosing: EventTarget | null = null
// Whether the choice is a drop: no browser holds one to `accept`
let isDrop = false

/* @__NO_SIDE_EFFECTS__ */
function createFileList(files: File[] = []) {
  const transfer = new DataTransfer()

  for (const file of files) {
    transfer.items.add(file)
  }

  return transfer.files
}

function rememberFiles(input: HTMLInputElement) {
  formers ??= new WeakMap()
  formers.set(input, input.files!)
}

function returnFiles(input: HTMLInputElement) {
  // With no click before it, as by `showPicker`, the first choice finds none
  input.files = formers?.get(input) ?? createFileList()
}

function onCancel({ target }: Event) {
  choosing = null
  returnFiles(target as HTMLInputElement)
}

function onDragLeave({ target }: Event) {
  (target as Element).removeAttribute('data-dragover')
}

// Whether the chooser would offer a file: by its type, `image/png`, `image/*` or `*/*`, or by the end of
// its name, `.png`
/* @__NO_SIDE_EFFECTS__ */
function isOffered({ name, type }: File, accept: string) {
  return accept.toLowerCase().match(/[^\s,]+/g)?.some(kind => (
    kind.endsWith('*')
      ? type.startsWith(kind.split('*')[0])
      : type === kind || name.toLowerCase().endsWith(kind)
  )) ?? true
}

/**
 * Empty an input as its chooser opens, so that a file it holds is a change too when it is chosen again:
 * the page may have let go of it since. A chooser that is cancelled puts back what was there.
 * @param input - The input.
 * @param event - The `click` that opens its chooser, or does not when it is prevented.
 */
export function startChoice(input: HTMLInputElement, event: Pick<Event, 'defaultPrevented'>) {
  if (!event.defaultPrevented) {
    // The second press of a double one finds it empty already
    if (choosing !== input) {
      rememberFiles(input)
    }

    choosing = input
    // By another list: `value = ''` would empty the one itself, and the page may keep it
    input.files = createFileList()
    input.addEventListener('cancel', onCancel)
  }
}

/**
 * Hold a choice to what an input takes. Of the files that it takes the page hears by the `change` itself.
 * With none, the input goes back to what it held, and nobody hears of the `change`.
 * @param input - The input.
 * @param event - Its `change`.
 * @param busy - Whether it takes nothing now.
 * @param maxSize - The most a file may weigh, in bytes.
 * @param onChange - The consumer's own handler of the `change`.
 * @param onRefuse - Told of the files that are not taken, and of those that are, which the page has heard of by
 * then.
 */
export function chooseFiles<E extends RefusableEvent>(
  input: HTMLInputElement,
  event: E,
  busy: boolean | undefined,
  maxSize: number | undefined,
  onChange: ((event: E) => void) | undefined,
  onRefuse: ((refused: File[], taken: File[]) => void) | undefined
) {
  const files = [...input.files!]
  const limit = maxSize ?? Infinity
  const refused = files.filter(file => file.size > limit || (isDrop && !isOffered(file, input.accept)))
  // An input of one file takes the first
  const taken = files.filter(file => !refused.includes(file)).slice(0, input.multiple ? Infinity : 1)

  choosing = null

  if (busy || !taken.length) {
    returnFiles(input)
    refuseEvent(event)
  } else {
    if (taken.length < files.length) {
      input.files = createFileList(taken)
    }

    rememberFiles(input)
    onChange?.(event)
  }

  if (!busy && refused.length) {
    onRefuse?.(refused, taken)
  }
}

/**
 * Answer files dragged over an input: whether it takes them, and by `data-dragover` that they are there.
 * @param input - The input.
 * @param event - The `dragover`.
 * @param busy - Whether it takes nothing now.
 * @param area - What they are over, where that takes them for the input.
 */
export function dragFiles(
  input: HTMLInputElement,
  event: FilesDragEvent,
  busy: boolean | undefined,
  area: Element = input
) {
  if (!event.defaultPrevented && isFileDrag(event)) {
    const isOpen = !busy && !input.matches(':disabled')

    // Where it takes none too: the browser would open the file
    event.preventDefault()
    event.dataTransfer!.dropEffect = isOpen ? 'copy' : 'none'
    area.toggleAttribute('data-dragover', isOpen)
    input.addEventListener('dragleave', onDragLeave)
  }
}

/**
 * Give an input the files dropped on it, as if a person had chosen them there.
 * @param input - The input.
 * @param event - The `drop`.
 */
export function dropFiles(input: HTMLInputElement, event: FilesDragEvent) {
  input.removeAttribute('data-dragover')

  if (!event.defaultPrevented) {
    event.preventDefault()
    rememberFiles(input)
    input.files = event.dataTransfer!.files
    isDrop = true
    input.dispatchEvent(new Event('change', {
      bubbles: true
    }))
    isDrop = false
  }
}
