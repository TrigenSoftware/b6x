import { useEffect } from 'react'
import {
  guardFileDrop,
  guardSecondPress
} from '@b6x/common'

/**
 * Keep the browser from opening files that are let go of where nothing takes them, such as beside a field. It guards
 * the whole application, so its root component calls it, once.
 */
export function useFileDropGuard() {
  useEffect(guardFileDrop, [])
}

/**
 * Keep the second press of a double one from what the first has brought under the pointer, such as the page under
 * a dialog that closed. It guards the whole application, so its root component calls it, once.
 */
export function useSecondPressGuard() {
  useEffect(guardSecondPress, [])
}
