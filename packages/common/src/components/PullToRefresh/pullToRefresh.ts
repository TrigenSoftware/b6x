import {
  type Pull,
  isTaken,
  watchPull
} from '../../touch.ts'

// How far down a finger goes before letting go refreshes, in pixels
const FAR = 140
// The progress is 1 there, and stays under this however far the finger goes on
const LIMIT = 3
const PROGRESS = '--pullToRefreshProgress'

/**
 * Hear when a finger pulls the page down from its very top to refresh it, in place of the browser's own
 * pull, which loads the document anew. The element is for the stylesheet of the application to show it:
 * while the finger is down it has `data-pulling`, with `far` once letting go refreshes, and
 * `--pullToRefreshProgress` is how much of that way is done, ever less for the same way of the finger.
 * @param root - The element. While it is hidden, the page is not pulled.
 * @param onRefresh - Called as the finger is let go of far enough down.
 * @returns A function that stops it.
 */
export function watchPullToRefresh(root: HTMLElement, onRefresh: () => void) {
  const { dataset, style } = root
  const page = document.documentElement
  let stop: (() => void) | undefined
  const onStart = (target: Element): Pull | undefined => {
    if (!root.checkVisibility() || isTaken(page, target)) {
      return
    }

    let progress: number

    return {
      onMove(down) {
        progress = LIMIT * down / (down + (LIMIT - 1) * FAR)
        style.setProperty(PROGRESS, `${progress}`)
        dataset.pulling = progress < 1 ? '' : 'far'
      },
      onEnd(time) {
        style.removeProperty(PROGRESS)
        delete dataset.pulling

        if (time && progress >= 1) {
          onRefresh()
        }
      }
    }
  }
  // While a finger may pull, the browser waits for the page before each scroll, so nobody listens to one
  // away from the top. A listener that comes with the finger itself is late for a quick one
  const watch = () => {
    if (scrollY >= 1) {
      stop?.()
      stop = undefined
    } else {
      stop ??= watchPull(page, onStart)
    }
  }

  watch()
  addEventListener('scroll', watch)

  return () => {
    removeEventListener('scroll', watch)
    stop?.()
  }
}
