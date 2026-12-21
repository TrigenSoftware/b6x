import { useId as useReactId } from 'react'

/**
 * The id that the parts of a component are wired by, such as a field and its hint: the one its
 * consumer gave, or else one of its own, the same on the server and in the browser.
 * @param id - The id the consumer gave, if any.
 * @returns The id to wire the component by.
 */
export function useId(id?: string) {
  const ownId = useReactId()

  return id ?? ownId
}
