import { useSyncExternalStore } from 'react'

/**
 * Subscribe to what tells of no change: `useSyncExternalStore` reads it again after each render.
 * @returns What stops it.
 */
/* @__NO_SIDE_EFFECTS__ */
export function subscribeToNothing() {
  return () => { /* Nothing to stop */ }
}

/**
 * Whether the browser has taken over what the server rendered. What it renders itself is its own at once.
 * @returns Whether it has: not on the server, nor in the render that hydrates.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false)
}
