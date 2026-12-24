import {
  defineCustomEvent,
  effect$
} from 'nanoviews'
import { watchLongPress } from '@b6x/common'

declare module 'nanoviews' {
  interface CustomEvents {
    /**
     * A long press: a finger, or a pen, is held on the element, such as a card to select it. The phone does
     * nothing of its own then: it opens no preview and no menu, selects no word, and there is no press once
     * the finger is let go of. One held on a field in the element, or on what has opened over it, is not heard.
     * Neither a mouse nor a keyboard has a long press: give another way to do the same.
     */
    onLongPress: () => void
  }
}

function useLongPress(element: HTMLElement | SVGElement, onLongPress: () => void) {
  effect$(() => watchLongPress(element, onLongPress))
}

/**
 * Define `onLongPress`, a prop of every element. It is for a library, which calls it in each component that
 * uses the prop: a bundle has the event only with such a component. An application imports
 * `custom-events/onLongPress` instead, once.
 */
export function defineLongPress() {
  defineCustomEvent('onLongPress', useLongPress)
}
