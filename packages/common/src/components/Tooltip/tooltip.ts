import { refuseEvent } from '../../events.ts'
import {
  startHiding,
  stopHiding
} from '../../motion.ts'

// How long a mouse takes over the gap between a control and its tooltip, a slow one too, in milliseconds
const GAP_TIME = 300
// Hides the last one, and says whether it was shown: there is one at a time
let hideLast: (() => boolean) | undefined
// When it went, or `Infinity` while it is shown
let hiddenAt = 0
// Whether focus is moved by a key: the last thing pressed is one that does it
let moving = false

function onInput(event: Event) {
  const { key } = event as KeyboardEvent

  moving = /^(Tab|Arrow|Home|End)/.test(key)

  // Escape is for the tooltip alone: the dialog around it stays open
  if (hideLast?.() && key === 'Escape') {
    refuseEvent(event)
  }
}

/**
 * Show a tooltip at its control as a mouse rests on that, or as the keyboard moves focus to it, until the
 * mouse leaves both of them, focus leaves the control, or a press or any key comes. As a mouse goes on to
 * the next control, that one's is shown at once. A finger sees none, and so does a browser that cannot
 * place it by the control, such as Safari 18.
 * @param tooltip - The tooltip, a `manual` popover.
 * @param anchor - The control.
 * @param delay - How long the mouse rests on the control first, in milliseconds.
 * @returns A function that stops it.
 */
export function watchTooltip(tooltip: HTMLElement, anchor: HTMLElement, delay = 300) {
  const controller = new AbortController()
  const options = {
    signal: controller.signal
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  let shown = false
  let focused = false
  const wait = (then: () => void, time: number) => {
    clearTimeout(timer)
    timer = setTimeout(then, time)
  }
  const hide = () => {
    const wasShown = shown

    clearTimeout(timer)
    shown = false
    focused = false

    if (wasShown) {
      hiddenAt = Date.now()
      startHiding(tooltip, '', () => {
        tooltip.hidePopover()
        stopHiding(tooltip)
      })
    }

    return wasShown
  }
  const show = () => {
    if (
      !shown
      // Not over what the control has opened
      && anchor.ariaExpanded !== 'true'
      && CSS.supports('position-area', 'block-end')
    ) {
      shown = true
      hiddenAt = Infinity
      stopHiding(tooltip)

      // Or it was on its way out
      if (!tooltip.matches(':popover-open')) {
        tooltip.showPopover({
          source: anchor
        })
      }
    }
  }
  const start = (time: number) => {
    if (hideLast !== hide) {
      hideLast?.()
      hideLast = hide
    }

    wait(show, time)
  }
  const onEnter = ({ pointerType }: PointerEvent) => {
    if (pointerType === 'mouse') {
      start(Date.now() - hiddenAt < delay ? 0 : delay)
    }
  }
  const onLeave = () => {
    if (!focused) {
      wait(hide, GAP_TIME)
    }
  }

  // Heard once, however many tooltips there are
  addEventListener('keydown', onInput, true)
  addEventListener('pointerdown', onInput, true)

  for (const element of [anchor, tooltip]) {
    element.addEventListener('pointerenter', onEnter, options)
    element.addEventListener('pointerleave', onLeave, options)
  }

  // Not `:focus-visible`: in Safari it matches after a press that opens a dialog too, and everywhere as
  // focus is given back to the control
  anchor.addEventListener('focusin', () => {
    if (moving) {
      focused = true
      start(0)
    }
  }, options)
  anchor.addEventListener('focusout', hide, options)

  return () => {
    controller.abort()
    hide()

    // Or the two would be kept, and the page they were in with them
    if (hideLast === hide) {
      hideLast = undefined
    }
  }
}
