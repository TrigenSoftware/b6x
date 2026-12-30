import { isIOS } from '../../touch.ts'
import type { CarouselOrder } from './carousel.ts'
import {
  getAsides,
  getNearest,
  getWay
} from './pages.ts'

// The column that a loop begins at, in the middle of those that its stylesheet has
const MIDDLE = 1000
// How far from the middle a page may be and still stand there, in pixels: at a zoom of 25% one of the screen is four
const SLACK = 2

/**
 * Put the pages of a carousel in a loop: the last one is followed by the first. None is copied. They stand in the
 * columns of a long row, round the page in view, and each goes from one side to the other while nobody sees it.
 * @param root - The carousel.
 * @param signal - Stops it.
 * @returns Where the pages stand.
 */
export function loopPages(root: HTMLElement, signal: AbortSignal): CarouselOrder {
  const { children } = root
  const options = {
    passive: true,
    signal
  }
  // The page that its owner has said, while it is on its way there
  let goal = -1
  // Where an arrow has asked for a turn
  let asked = 0
  // The place that a finger has taken it at, until a wheel or its owner turns it. It is `NaN` on an iPhone, and once
  // the finger's scroll has ended: any page is a stop then
  let taken: number | undefined
  // `NaN` for a page that has none yet
  const getPlace = (page: number) => Number((children[page] as HTMLElement | undefined)?.style.gridColumnStart || NaN)
  // Before the next layout, or Safari goes to another page: it knows the one it is snapped to by its number in the row
  const forget = () => {
    root.style.scrollSnapType = 'none'
  }
  const place = (way = 0, start?: number) => {
    const { length } = children
    const asides = getAsides(root)
    const page = getNearest(asides)
    const column = start ?? (getPlace(page) || MIDDLE)
    // How far that is from the middle, along the way of the pages
    const aside = asides[page] * getWay(root)
    // Where all that nobody sees go. Of two pages the other one stays where it is: the browser may still be snapped
    // to it, and would follow it
    const side = way || (length === 2 ? getPlace(1 - page) - column : 0)
    // How many of them stand before the one in view
    let before = (length - 1) >> 1

    if (side > 0) {
      before = Number(aside > SLACK)
    } else if (side < 0) {
      before = length - 1 - Number(aside < -SLACK)
    }

    // None holds it on its way: Safari would go back to the one that it is snapped to
    root.style.scrollSnapType = goal < 0 ? '' : 'none'

    for (let index = 0; index < length; index++) {
      const { style } = children[index] as HTMLElement
      const own = column + (index - page + length + before) % length - before

      style.gridColumnStart = String(own)
      // Those that move under a finger too: Chrome passes over a page to the next stop
      style.scrollSnapAlign = Math.abs(own - taken!) > 1 ? 'none' : ''
    }
  }
  // While no person moves it
  const arrange = () => {
    forget()
    place()
  }
  // Once its scroll has ended, at a page: that of its owner, if it was on its way there
  const settle = () => {
    const asides = getAsides(root)
    const page = getNearest(asides)

    if (Math.abs(asides[page]) <= SLACK && (goal < 0 || page === goal)) {
      goal = -1
      arrange()
    }
  }

  root.addEventListener('scroll', () => {
    if (taken !== undefined) {
      place()
    } else if (!('onscrollend' in window)) {
      // Safari 18 tells of no end
      settle()
    }
  }, options)
  root.addEventListener('scrollend', () => {
    // The next scroll may be that of no finger, and it stops anywhere
    if (taken !== undefined) {
      taken = NaN
    }

    settle()
  }, options)
  root.addEventListener('touchstart', () => {
    goal = -1
    taken = isIOS() ? NaN : getPlace(getNearest(getAsides(root)))
    place()
  }, options)
  root.addEventListener('wheel', ({ deltaX }) => {
    const isOnItsWay = goal >= 0

    goal = -1
    taken = undefined

    if (children.length === 2) {
      place(deltaX * getWay(root))
    } else if (isOnItsWay) {
      place()
    }
  }, options)

  return {
    getPlace,
    getBeside(page, way) {
      const { length } = children

      asked = way

      return length > 1 ? (page + way + length) % length : -1
    },
    arrange,
    turn(from, to) {
      forget()

      const { length } = children
      const page = getNearest(getAsides(root))
      // At first, and once in hundreds of turns
      const isAnew = !(Math.abs(getPlace(page) - MIDDLE) < MIDDLE / 2)
      let way = 0

      goal = -1
      taken = undefined

      if (children[to] && page !== to) {
        // The short way round, and of two pages where the arrow points
        const isBack = length > 2 ? (to - from + length) % length * 2 > length : asked < 0

        goal = to
        way = isBack ? -1 : 1
      }

      asked = 0
      place(way, isAnew ? MIDDLE : undefined)

      return isAnew
    }
  }
}
