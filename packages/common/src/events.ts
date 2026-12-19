/**
 * What a refusal needs of an event: a DOM event and a React one both have it.
 */
export interface RefusableEvent {
  preventDefault(): void
  stopPropagation(): void
}

/**
 * Refuse an event: no default action, and no handler after this one hears of it. Called in the
 * capture phase, it keeps the event from the control's own handlers and from the bubbling ones of
 * its ancestors.
 * @param event - The event to refuse.
 */
export function refuseEvent(event: RefusableEvent) {
  event.preventDefault()
  event.stopPropagation()
}
