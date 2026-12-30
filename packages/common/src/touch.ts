import { isTouch } from './focus.ts'

// A finger that has gone less is still a press, and so is a mouse, in pixels
export const SLOP = 4

// Two presses of a finger so near each other are a double one, in milliseconds and in pixels
const DOUBLE_TIME = 300
const DOUBLE_WAY = 30
// A finger held so long, and gone no further, is a long press, as iOS has it
const LONG_TIME = 500
const LONG_WAY = 10
// What a phone does with one of its own: a preview of a link or a picture, and a word selected
const LONG_STYLES = ['-webkit-touch-callout', '-webkit-user-select']
// Let go of further than this part of its size, what a finger pulls goes away
const FAR = 0.3
// The way of its last moment, in milliseconds, tells how fast it goes
const MOMENT = 80
// It would go on for so many such moments
const AHEAD = 4

/**
 * Whether the browser is that of an iPhone or an iPad: whatever its name, it is Safari.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isIOS() {
  // No other browser knows this property
  return CSS.supports('-webkit-touch-callout: none')
}

export interface Pull {
  /**
   * The finger has moved.
   * @param way - How far it is from where it was put, in pixels: down, and never less than none, or aside,
   * less than none to the left.
   * @param time - When.
   */
  onMove(way: number, time: number): void
  /**
   * The pull is over.
   * @param time - When the finger was let go of. Nothing where it was taken away: by the browser, by a
   * second finger or by a stop.
   */
  onEnd(time?: number): void
}

/**
 * Whether a selection has an end in an area: Safari tells the page of a finger on that too.
 * @param area - The area.
 * @returns Whether it does.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isSelected(area: Element) {
  const { isCollapsed, anchorNode } = getSelection()!

  return !isCollapsed && area.contains(anchorNode)
}

/**
 * Whether a finger that goes down from an element is for something else than a pull.
 * @param area - What would be pulled: a dialog, or the root element for the whole page.
 * @param target - The element.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isTaken(area: Element, target: Element) {
  if (
    // The page, which still goes up: it is zoomed in, or the on-screen keyboard has moved it
    visualViewport!.offsetTop >= 1
    || isSelected(area)
    // A dialog or a popover over it, a picture zoomed in, a slider, or the caret of a field
    || target.closest('html, dialog, [popover], [data-zoomed], [type=range], :read-write:focus') !== area
  ) {
    return true
  }

  for (let node = target; ; node = node.parentElement!) {
    // A list that still scrolls up, or a map: a move down there is not the browser's, as it is with
    // `auto`, `manipulation`, `pan-y` and `pan-down`
    if (node.scrollTop >= 1 || !/auto|manip|-y|down/.test(getComputedStyle(node).touchAction)) {
      return true
    }

    if (node === area) {
      return false
    }
  }
}

/**
 * Hear a finger that pulls an area down, or aside. The browser does nothing with it then.
 * @param area - Where the finger is put.
 * @param onStart - Called with what is under the finger as it starts, unless it goes another way, or the
 * browser or a script in the area has it. Gives what hears of this pull, or nothing to leave the finger.
 * @param aside - Whether it pulls to the left and to the right, and not down.
 * @returns A function that stops it.
 */
export function watchPull(
  area: HTMLElement,
  onStart: (target: Element) => Pull | undefined,
  aside?: boolean
) {
  const controller = new AbortController()
  const { signal } = controller
  // The finger that may pull
  let finger: Touch | undefined
  let pull: Pull | undefined
  const release = (event?: Event) => {
    pull?.onEnd(event?.type === 'touchend' ? event.timeStamp : undefined)
    pull = undefined
    finger = undefined
  }
  const move = (event: Event) => {
    if (!finger) {
      return
    }

    const { clientX, clientY } = (event as TouchEvent).touches[0]
    const x = clientX - finger.clientX
    const y = clientY - finger.clientY
    const [way, across] = aside ? [x, y] : [Math.max(0, y), x]

    if (!pull) {
      if (Math.abs(way) < SLOP) {
        return
      }

      if (Math.abs(way) > Math.abs(across) && event.cancelable && !event.defaultPrevented) {
        pull = onStart(event.target as Element)
      }

      if (!pull) {
        finger = undefined
        return
      }
    }

    // Or the browser scrolls
    event.preventDefault()
    pull.onMove(way, event.timeStamp)
  }
  // While what is under the finger is in the page, the area hears it, after the scripts there
  const moveGone = (event: Event) => {
    if (!(event.target as Element).isConnected) {
      move(event)
    }
  }

  area.addEventListener('touchstart', ({ target, touches }) => {
    // A second finger lets go
    release()

    if (touches.length === 1) {
      finger = touches[0]
      // All that follows comes to what is under the finger, also when that has gone from the page
      target!.addEventListener('touchmove', moveGone, {
        passive: false,
        signal
      })
      target!.addEventListener('touchend', release, {
        signal
      })
      target!.addEventListener('touchcancel', release, {
        signal
      })
    }
  }, {
    passive: true,
    signal
  })
  area.addEventListener('touchmove', move, {
    passive: false,
    signal
  })

  return () => {
    release()
    controller.abort()
  }
}

/**
 * Let an element follow a finger that pulls it. Let go of far away or with a flick, it is to leave. Out
 * or back, it goes on from there by its own motion, the pull being its `translate`.
 * @param element - The element.
 * @param onAway - Called when it is to leave, with how far it would go on: less than none to the left.
 * @param aside - Whether it is pulled to the left and to the right, and not down.
 * @returns What hears of the pull.
 */
export function followPull(element: HTMLElement, onAway: (way: number) => void, aside?: boolean): Pull {
  const { style } = element
  // The inline styles from before the pull
  const { transition, translate, willChange } = style
  // How far the finger has been and when. In its place since long ago: a flick may be over within
  // a moment
  const path = [[0, 0]]

  style.transition = 'none'
  // On a layer of its own it is moved, and not drawn again at each step
  style.willChange = 'translate'

  return {
    onMove(way, time) {
      path.push([way, time])
      style.translate = aside ? `${way}px` : `0 ${way}px`
    },
    onEnd(time) {
      style.transition = transition
      style.translate = translate
      style.willChange = willChange

      if (time) {
        const [way] = path.at(-1)!
        const [from] = path.findLast(([, moment]) => time - moment >= MOMENT)!
        const end = way + (way - from) * AHEAD

        // Not one that is on its way back
        if (end * Math.sign(way) > (aside ? element.offsetWidth : element.offsetHeight) * FAR) {
          onAway(end)
        }
      }
    }
  }
}

export interface Pinch {
  /**
   * The fingers have moved.
   * @param times - How many times further apart they are than where they were put.
   * @param x - The point between them, from the left of the window, in pixels.
   * @param y - The same from its top.
   */
  onMove(times: number, x: number, y: number): void
  /**
   * The pinch is over: a finger is gone, or a third one has come. With what `onMove` was told last.
   */
  onEnd(times: number, x: number, y: number): void
}

// How far apart two fingers are, and the point between them
function measure([first, second]: TouchList) {
  return [
    Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
    (first.clientX + second.clientX) / 2,
    (first.clientY + second.clientY) / 2
  ] as const
}

/**
 * Hear two fingers that go apart or together in an area. The browser does nothing with them then, unless
 * the page is zoomed in already: that is its own to zoom out.
 * @param area - Where the fingers are put.
 * @param onStart - Called with the point between them. Gives what hears of this pinch, or nothing.
 * @returns A function that stops it.
 */
export function watchPinch(area: HTMLElement, onStart: (x: number, y: number) => Pinch | undefined) {
  const controller = new AbortController()
  const { signal } = controller
  const viewport = visualViewport!
  let pinch: Pinch | undefined
  // How far apart the fingers were put
  let apart: number
  let last: [times: number, x: number, y: number]
  // Not by the events alone: the browser would zoom the page where the first finger has moved before the
  // second one came
  const setTouchAction = () => {
    area.style.touchAction = viewport.scale > 1 ? 'manipulation' : 'pan-x pan-y'
  }
  const release = () => {
    pinch?.onEnd(...last)
    pinch = undefined
  }
  const move = (event: Event) => {
    const { touches } = event as TouchEvent

    // Not one that the browser scrolls by already, nor of a finger left alone: the other one may have been
    // put beside the area, and its end is not heard then
    if (pinch && event.cancelable && touches[1]) {
      const [distance, x, y] = measure(touches)

      event.preventDefault()
      last = [distance / apart, x, y]
      pinch.onMove(...last)
    }
  }

  setTouchAction()
  viewport.addEventListener('resize', setTouchAction, {
    signal
  })
  area.addEventListener('touchstart', ({ target, touches }) => {
    release()
    // All that follows comes to what is under the finger, also when that has gone from the page
    target!.addEventListener('touchmove', move, {
      passive: false,
      signal
    })
    target!.addEventListener('touchend', release, {
      signal
    })
    target!.addEventListener('touchcancel', release, {
      signal
    })

    if (touches.length === 2 && viewport.scale === 1) {
      const [distance, x, y] = measure(touches)

      apart = distance
      last = [1, x, y]
      pinch = onStart(x, y)
    }
  }, {
    passive: true,
    signal
  })
  // So that the browser asks: a listener that comes with the fingers is late for that
  area.addEventListener('touchmove', () => undefined, {
    passive: false,
    signal
  })

  return () => {
    release()
    controller.abort()
  }
}

/**
 * Hear a double press in an area. Of a mouse it is what the system takes for one. Of a finger the area
 * tells itself, as Chrome does not always say `dblclick` then, and Safari hardly ever. Where one does, and
 * the area has told of none, that counts too.
 * @param area - Where the presses are.
 * @param onPress - Called with the event of the second one.
 * @returns A function that stops it.
 */
export function watchDoublePress(area: HTMLElement, onPress: (event: MouseEvent) => void) {
  const controller = new AbortController()
  const { signal } = controller
  let last: PointerEvent | undefined

  // A finger that scrolls has none: the browser cancels it
  area.addEventListener('pointerup', (event) => {
    // The other finger of a pinch may go where the first one went, a moment later
    if (!event.isPrimary) {
      return
    }

    if (
      last
      && event.pointerType !== 'mouse'
      && event.timeStamp - last.timeStamp < DOUBLE_TIME
      && Math.hypot(event.clientX - last.clientX, event.clientY - last.clientY) < DOUBLE_WAY
    ) {
      // A third press is the first of another two
      last = undefined
      onPress(event)
    } else {
      last = event
    }
  }, {
    signal
  })
  area.addEventListener('dblclick', (event) => {
    // Nothing is left of the two that the area has told of
    if (last) {
      last = undefined
      onPress(event)
    }
  }, {
    signal
  })

  return () => controller.abort()
}

// An element of HTML or of SVG: by their union alone the events would have no types of their own
type AnyElement = GlobalEventHandlers & (HTMLElement | SVGElement)

/**
 * Hear a long press in an area: a finger, or a pen, that is held on it. The phone does nothing of its own
 * then: it opens no preview and no menu, selects no word, and there is no press once it is let go of.
 * @param area - Where the finger is held.
 * @param onPress - Called while it is still there.
 * @returns A function that stops it. A finger still held then presses nothing either.
 */
export function watchLongPress(area: AnyElement, onPress: () => void) {
  const controller = new AbortController()
  const { signal } = controller
  const { style } = area
  // The inline styles from before it
  const styles = LONG_STYLES.map(name => [name, style.getPropertyValue(name)])
  let timer: ReturnType<typeof setTimeout> | undefined
  // Whether a finger has been held long enough and is still there
  let held = false
  // Whether it is to stop with that finger
  let stopped = false
  const stop = () => {
    clearTimeout(timer)
    controller.abort()

    for (const [name, value] of styles) {
      style.setProperty(name, value)
    }
  }
  // Not one on a field or a slider in the area, nor on what has opened over it
  const isFree = (target: EventTarget | null) => !area.contains(
    (target as Element).closest('dialog, [popover], [type=range], :read-write')
  )

  // The words are left to a mouse
  if (isTouch()) {
    for (const [name] of styles) {
      style.setProperty(name, 'none')
    }
  }

  // The system tells of it, after the time its user has chosen. The key of the menu counts as a mouse
  area.addEventListener('contextmenu', (event) => {
    if (/touch|pen/.test(event.pointerType) && !event.defaultPrevented && isFree(event.target)) {
      event.preventDefault()
      onPress()
    }
  }, {
    signal
  })

  // Only iOS does not
  if (isIOS()) {
    // The finger that may be held
    let finger: Touch | undefined
    const release = (event: Event) => {
      clearTimeout(timer)
      finger = undefined

      if (held) {
        event.preventDefault()
        held = false
      }

      if (stopped) {
        stop()
      }
    }
    const move = (event: Event) => {
      const { clientX, clientY } = (event as TouchEvent).touches[0]

      if (finger && Math.hypot(clientX - finger.clientX, clientY - finger.clientY) > LONG_WAY) {
        clearTimeout(timer)
      }
    }

    area.addEventListener('touchstart', ({ target, touches }) => {
      // A second finger lets go
      clearTimeout(timer)
      held = false
      finger = touches.length === 1 && isFree(target) ? touches[0] : undefined

      if (finger) {
        // All that follows comes to what is under the finger, also when that has gone from the page
        target!.addEventListener('touchmove', move, {
          passive: true,
          signal
        })
        target!.addEventListener('touchend', release, {
          signal
        })
        target!.addEventListener('touchcancel', release, {
          signal
        })
        timer = setTimeout(() => {
          held = true
          onPress()
        }, LONG_TIME)
      }
    }, {
      passive: true,
      signal
    })
    // So that Safari asks: a listener that comes with the finger is late for that
    area.addEventListener('touchend', () => undefined, {
      signal
    })
    // It would take up a link or a picture to drag it
    area.addEventListener('dragstart', (event) => {
      if (finger) {
        event.preventDefault()
      }
    }, {
      signal
    })
  }

  return () => {
    // The press may be what stops it: its end is still refused
    if (held) {
      stopped = true
    } else {
      stop()
    }
  }
}
