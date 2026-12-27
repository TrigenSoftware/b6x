/**
 * What a refusal needs of an event: a DOM event and a React one both have it.
 */
export interface RefusableEvent {
  preventDefault(): void
  stopPropagation(): void
}

/**
 * What a key does is told by: a DOM event and a React one both have it.
 */
export interface KeyEvent {
  key: string
  defaultPrevented: boolean
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
}

/**
 * What an answer to a `cancel` needs of it: a DOM event and a React one both have it.
 */
export interface CancelEvent {
  target: EventTarget | null
  cancelable: boolean
  defaultPrevented: boolean
  preventDefault(): void
}

/**
 * What tells where a press lands: a DOM event and a React one both have it.
 */
export interface PressEvent {
  target: EventTarget | null
  clientX: number
  clientY: number
}

/**
 * What tells what a press is about to give focus to: a DOM event and a React one both have it.
 */
export interface FocusingEvent {
  target: EventTarget | null
  currentTarget: EventTarget | null
  preventDefault(): void
}

/**
 * What tells where focus goes as it leaves an element: a DOM event and a React one both have it.
 */
export interface LeavingEvent {
  target: EventTarget | null
  currentTarget: EventTarget | null
  relatedTarget: EventTarget | null
  stopPropagation(): void
}
