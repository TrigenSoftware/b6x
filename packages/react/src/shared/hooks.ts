import {
  type Ref,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'

/**
 * A ref of the component's own on an element that its consumer may have too: an element has one `ref`, so the
 * consumer's gets the same element by this.
 * @param ref - The consumer's.
 * @returns The one for the element.
 */
export function useSharedRef<T>(ref: Ref<T> | undefined) {
  const ownRef = useRef<T>(null)

  useImperativeHandle(ref, () => ownRef.current!, [])

  return ownRef
}

/**
 * Subscribe to what tells of no change: `useSyncExternalStore` reads it again after each render.
 * @returns What stops it.
 */
/* @__NO_SIDE_EFFECTS__ */
export function subscribeToNothing() {
  return () => { /* Nothing to stop */ }
}

/**
 * One function for every render, which calls that of the latest. It is for what a press leads to, as an Effect
 * Event is for effects alone.
 * @param callback - That of this render.
 * @returns The one that stays the same.
 */
export function useLatestCallback<Args extends unknown[], Result>(callback: (...args: Args) => Result) {
  const callbackRef = useRef(callback)

  useLayoutEffect(() => {
    callbackRef.current = callback
  })

  return useCallback((...args: Args) => callbackRef.current(...args), [])
}
