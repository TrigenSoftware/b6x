import { isKeyTaken } from '../../focus.ts'
import { isIOS } from '../../touch.ts'

// How many pages on an arrow goes, where the pages go from left to right
const STEPS: Record<string, number | undefined> = {
  ArrowLeft: -1,
  ArrowRight: 1
}
// How long its owner has to take a turn, in milliseconds. The browser has brought the page by then: Chrome
// would go on with that over any other scroll
const ANSWER_TIME = 1000

function getMiddle(element: Element) {
  const { left, right } = element.getBoundingClientRect()

  return (left + right) / 2
}

/**
 * Keep a carousel at the page that its owner says, and hear when a person turns it.
 * @param root - The carousel: what scrolls. Its children are the pages.
 * @param onTurn - Called with the page that a person turns it to, by a finger, a wheel or a key. It goes
 * back from a page that its owner does not say then.
 * @returns A function that tells it the page its owner says, and one that stops it.
 */
export function watchCarousel(root: HTMLElement, onTurn: (index: number) => void) {
  const { children } = root
  const controller = new AbortController()
  const { signal } = controller
  // The page that its owner says, and the one it is at
  let wanted = 0
  let current = 0
  let width = 0
  // On its way to where its owner has said: the pages that it passes are not turned to
  let turning = false
  let answer: ReturnType<typeof setTimeout> | undefined
  const getNearest = () => {
    const middle = getMiddle(root)
    const distances = Array.from(children, page => Math.abs(getMiddle(page) - middle))

    return distances.indexOf(Math.min(...distances))
  }
  // Where it may stop: at any page, or at the one that a finger has taken it at and those beside it.
  // Chrome passes over a page at a long swift swipe, whatever `scroll-snap-stop` says
  const setStops = (taken = NaN) => {
    for (let index = 0; index < children.length; index++) {
      (children[index] as HTMLElement).style.scrollSnapAlign = Math.abs(index - taken) > 1 ? 'none' : ''
    }
  }
  const turn = (behavior?: ScrollBehavior) => {
    current = wanted

    // It may come later
    if (children[wanted]) {
      turning = getNearest() !== wanted
      setStops()
      root.scrollTo({
        left: root.scrollLeft + getMiddle(children[wanted]) - getMiddle(root),
        behavior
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
    // Not as it grows with a picture that has loaded: a finger may be on it
    if (root.clientWidth !== width) {
      width = root.clientWidth
      turn('instant')
    }
  })
  // They may come once its owner has said the page, and before the one it is at
  const pages = new MutationObserver(() => {
    if (getNearest() !== current) {
      turn('instant')
    }
  })

  sizes.observe(root)
  pages.observe(root, {
    childList: true
  })
  root.addEventListener('scroll', () => {
    const nearest = getNearest()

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
      setStops(getNearest())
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
  // On the window, after a picture zoomed in: that hears the arrows on the document
  window.addEventListener('keydown', (event) => {
    const step = STEPS[event.key]

    if (step && !isKeyTaken(root, event)) {
      const next = current + (root.matches(':dir(rtl)') ? -step : step)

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
