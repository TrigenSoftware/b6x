import { isKeyTaken } from '../../focus.ts'
import { isIOS } from '../../touch.ts'
import {
  getAsides,
  getNearest,
  getWay
} from './pages.ts'

// How many pages on an arrow goes, where the pages go from left to right
const STEPS: Record<string, number | undefined> = {
  ArrowLeft: -1,
  ArrowRight: 1
}
// How long its owner has to take a turn, in milliseconds. The browser has brought the page by then: Chrome
// would go on with that over any other scroll
const ANSWER_TIME = 1000
// How long the browser has to bring into view what takes focus, in milliseconds. Safari takes its time with a field, and
// that scroll would end any other one
const FOCUS_TIME = 100

/**
 * Where the pages of a carousel stand, when that is not one after another.
 */
export interface CarouselOrder {
  /**
   * The place of a page in the row.
   */
  getPlace(page: number): number
  /**
   * The page that is beside another one, on, 1, or back, -1.
   */
  getBeside(page: number, way: number): number
  /**
   * Put the pages round the one in view.
   */
  arrange(): void
  /**
   * Put the pages on the way from one to another.
   * @returns Whether it goes there at once, as the row begins anew.
   */
  turn(from: number, to: number): boolean
}

/**
 * Keep a carousel at the page that its owner says, and hear when a person turns it.
 * @param root - The carousel: what scrolls. Its children are the pages.
 * @param onTurn - Called with the page that a person turns it to, by a finger, a wheel or a key. It goes
 * back from a page that its owner does not say then.
 * @param createOrder - What puts the pages in another order, such as `loopPages`.
 * @returns A function that tells it the page its owner says, and one that stops it.
 */
export function watchCarousel(
  root: HTMLElement,
  onTurn: (index: number) => void,
  createOrder?: (root: HTMLElement, signal: AbortSignal) => CarouselOrder
) {
  const { children } = root
  const controller = new AbortController()
  const { signal } = controller
  // It hears of a scroll before the rest here does
  const order = createOrder?.(root, signal)
  // The page that its owner says, and the one it is at
  let wanted = 0
  let current = 0
  let width = 0
  // On its way to where its owner has said: the pages that it passes are not turned to
  let turning = false
  let answer: ReturnType<typeof setTimeout> | undefined
  const getPlace = order?.getPlace ?? ((page: number) => page)
  // Where it may stop: at any page, or at the one that a finger has taken it at and those beside it.
  // Chrome passes over a page at a long swift swipe, whatever `scroll-snap-stop` says
  const setStops = (taken = NaN) => {
    for (let index = 0; index < children.length; index++) {
      (children[index] as HTMLElement).style.scrollSnapAlign = Math.abs(getPlace(index) - taken) > 1 ? 'none' : ''
    }
  }
  const turn = (behavior?: ScrollBehavior) => {
    const isAnew = order?.turn(current, wanted)

    current = wanted

    // It may come later
    if (children[wanted]) {
      const asides = getAsides(root)

      turning = getNearest(asides) !== wanted
      setStops()
      root.scrollTo({
        left: root.scrollLeft + asides[wanted],
        behavior: isAnew ? 'instant' : behavior
      })
    }
  }
  const follow = () => {
    if (current !== wanted) {
      turn()
    }
  }
  // The first time too, before the browser draws. As a phone is turned, Safari may leave it at another page
  const sizes = new ResizeObserver(() => {
    // No width while it has no height: its pages are empty then, and Safari goes to any of them as the first one fills
    const next = root.clientHeight && root.clientWidth

    // Not as it grows with a picture that has loaded: a finger may be on it
    if (next !== width) {
      width = next
      turn('instant')
    }
  })
  // They may come once its owner has said the page, and before the one it is at
  const pages = new MutationObserver(() => {
    order?.arrange()

    if (getNearest(getAsides(root)) !== current) {
      turn('instant')
    }
  })

  sizes.observe(root)
  pages.observe(root, {
    childList: true
  })
  root.addEventListener('scroll', () => {
    const nearest = getNearest(getAsides(root))

    if (nearest === current) {
      turning = false
    } else if (!turning && nearest >= 0 && root.clientWidth === width) {
      current = nearest
      onTurn(nearest)
      clearTimeout(answer)
      answer = setTimeout(follow, ANSWER_TIME)
    }
  }, {
    signal
  })
  root.addEventListener('touchstart', () => {
    turning = false

    // Safari of a phone keeps to the stops, and would jump: it knows its own by the number among them
    if (!isIOS()) {
      setStops(getPlace(getNearest(getAsides(root))))
    }
  }, {
    passive: true,
    signal
  })
  root.addEventListener('wheel', () => {
    turning = false
    setStops()
  }, {
    passive: true,
    signal
  })
  root.addEventListener('scrollend', () => setStops(), {
    signal
  })
  // The browser brings what takes focus into view, and not its page: when a part of it is seen, it may stay where it is
  root.addEventListener('focusin', ({ target, relatedTarget }) => {
    // From nowhere it comes back with the window, and under a pointer that presses nothing moves
    if (relatedTarget && (target as Element).matches(':focus-visible')) {
      setTimeout(() => {
        const page = Array.from(children, page => page.contains(target as Element)).indexOf(true)

        if (page >= 0 && page !== current && !signal.aborted) {
          onTurn(page)
        }
      }, FOCUS_TIME)
    }
  }, {
    signal
  })
  // On the window, after a picture zoomed in: that hears the arrows on the document
  window.addEventListener('keydown', (event) => {
    const step = STEPS[event.key]

    if (step && !isKeyTaken(root, event)) {
      const way = step * getWay(root)
      const next = order?.getBeside(current, way) ?? current + way

      event.preventDefault()

      if (children[next]) {
        onTurn(next)
      }
    }
  }, {
    signal
  })

  return [
    (index: number) => {
      wanted = index
      follow()
    },
    () => {
      clearTimeout(answer)
      sizes.disconnect()
      pages.disconnect()
      controller.abort()
    }
  ] as const
}
