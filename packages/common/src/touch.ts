// A finger that has gone down less is still a press, in pixels
const SLOP = 4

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
    // A dialog or a popover over it, a slider, or the caret of a field
    || target.closest('html, dialog, [popover], [type=range], :read-write:focus') !== area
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
