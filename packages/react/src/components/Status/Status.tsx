import {
  type ComponentPropsWithRef,
  useEffect,
  useState
} from 'react'
import { LIVE_REGION_DELAY } from '@b6x/common'

export interface StatusProps extends Omit<ComponentPropsWithRef<'span'>, 'role'> {}

/**
 * A message that assistive technologies announce as it comes, without moving focus: what is being
 * saved, what has been found. It is in the page before its message, which is heard then even when
 * both come together. Without a message it stays empty, ready for the next.
 */
export function Status({
  children,
  ...props
}: StatusProps) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => setReady(true), LIVE_REGION_DELAY)

    return () => clearTimeout(timeout)
  }, [])

  return (
    <span
      role='status'
      {...props}
    >
      {ready && children}
    </span>
  )
}
