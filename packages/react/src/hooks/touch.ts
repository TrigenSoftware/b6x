import {
  type RefObject,
  useEffectEvent,
  useLayoutEffect
} from 'react'
import { watchLongPress } from '@b6x/common'

/**
 * Hear a long press: a finger, or a pen, held on an element, such as a card to select it. The phone does
 * nothing of its own then: it opens no preview and no menu, selects no word, and there is no press once
 * the finger is let go of. One held on a field in the element, or on what has opened over it, is not heard.
 * Neither a mouse nor a keyboard has a long press: give another way to do the same.
 * @param ref - The element, in this component or below it. It is in the page as long as there is a handler.
 * @param onLongPress - Called while the finger is still there. With none the phone does what it would.
 */
export function useLongPress(ref: RefObject<HTMLElement | SVGElement | null>, onLongPress: (() => void) | undefined) {
  const watched = Boolean(onLongPress)
  const onLongPressCallback = useEffectEvent(() => onLongPress!())

  useLayoutEffect(() => {
    if (watched) {
      return watchLongPress(ref.current!, onLongPressCallback)
    }
  }, [ref, watched])
}
