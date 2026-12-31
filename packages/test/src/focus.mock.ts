import { vi } from 'vitest'

/**
 * Make the main pointer a finger, as on a phone, until `vi.unstubAllGlobals`.
 */
export function stubFinger() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(pointer: coarse)'
  }))
}
