// A finger that has gone less is still a press, and so is a mouse, in pixels
export const SLOP = 4

// Two presses of a finger so near each other are a double one, in milliseconds and in pixels
const DOUBLE_TIME = 300
const DOUBLE_WAY = 30

export interface Pull {
  /**
   * The finger has moved.
   * @param down - How far down it is from where it was put, in pixels, and never less than none.
   * @param time - When.
   */
  onMove(down: number, time: number): void
  /**
   * The pull is over.
   * @param time - When the finger was let go of. Nothing where it was taken away: by the browser, by a
   * second finger or by a stop.
   */
  onEnd(time?: number): void
}

/**
 * Whether a finger that goes down from an element is for something else than a pull.
 * @param area - What would be pulled: a dialog, or the root element for the whole page.
 * @param target - The element.
 * @returns Whether it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function isTaken(area: Element, target: Element) {
  const { isCollapsed, anchorNode } = getSelection()!

  if (
    // The page, which still goes up: it is zoomed in, or the on-screen keyboard has moved it
    visualViewport!.offsetTop >= 1
    // An end of a selection in the area, which Safari tells the page of too
    || (!isCollapsed && area.contains(anchorNode))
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
 * Hear a finger that pulls an area down. The browser does nothing with it then.
 * @param area - Where the finger is put.
 * @param onStart - Called with what is under the finger as it starts down, unless it goes aside, or the
 * browser or a script in the area has it. Gives what hears of this pull, or nothing to leave the finger.
 * @returns A function that stops it.
 */
export function watchPull(area: HTMLElement, onStart: (target: Element) => Pull | undefined) {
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

  area.addEventListener('touchstart', ({ target, touches }) => {
    // A second finger lets go
    release()

    if (touches.length === 1) {
      finger = touches[0]
      // The end comes to what is under the finger, also when that has gone from the page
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
  area.addEventListener('touchmove', (event) => {
    if (!finger) {
      return
    }

    const { clientX, clientY } = event.touches[0]
    const down = clientY - finger.clientY

    if (!pull) {
      if (down < SLOP) {
        return
      }

      if (down > Math.abs(clientX - finger.clientX) && event.cancelable && !event.defaultPrevented) {
        pull = onStart(event.target as Element)
      }

      if (!pull) {
        finger = undefined
        return
      }
    }

    // Or the browser scrolls
    event.preventDefault()
    pull.onMove(Math.max(0, down), event.timeStamp)
  }, {
    passive: false,
    signal
  })

  return () => {
    release()
    controller.abort()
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

  setTouchAction()
  viewport.addEventListener('resize', setTouchAction, {
    signal
  })
  area.addEventListener('touchstart', ({ touches }) => {
    release()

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
  area.addEventListener('touchmove', (event) => {
    // Not one that the browser scrolls by already
    if (pinch && event.cancelable) {
      const [distance, x, y] = measure(event.touches)

      event.preventDefault()
      last = [distance / apart, x, y]
      pinch.onMove(...last)
    }
  }, {
    passive: false,
    signal
  })
  area.addEventListener('touchend', release, {
    signal
  })
  area.addEventListener('touchcancel', release, {
    signal
  })

  return () => {
    release()
    controller.abort()
  }
}

/**
 * Hear a double press in an area. Of a mouse it is what the system takes for one. Of a finger the area
 * tells itself: Chrome does not always say `dblclick` then, and Safari hardly ever.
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
    if (last?.pointerType === 'mouse') {
      onPress(event)
    }
  }, {
    signal
  })

  return () => controller.abort()
}
