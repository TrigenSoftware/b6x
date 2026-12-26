import { useEffect } from 'react'
import { guardSecondPress } from '@b6x/common'

/**
 * Keep the second press of a double one from what the first has brought under the pointer, such as the page under
 * a dialog that closed. It guards the whole application, so its root component calls it, once.
 */
export function useSecondPressGuard() {
  useEffect(guardSecondPress, [])
}
