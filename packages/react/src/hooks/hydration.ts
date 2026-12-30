import { useSyncExternalStore } from 'react'
import { subscribeToNothing } from '../shared/hooks.ts'

/**
 * Whether the browser has taken over what the server rendered. What it renders itself is its own at once.
 * @returns Whether it has: not on the server, nor in the render that hydrates.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false)
}
