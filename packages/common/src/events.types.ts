/**
 * What a refusal needs of an event: a DOM event and a React one both have it.
 */
export interface RefusableEvent {
  preventDefault(): void
  stopPropagation(): void
}

/**
 * What tells a key of a select: a DOM event and a React one both have it.
 */
export interface KeyEvent {
  key: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
}
