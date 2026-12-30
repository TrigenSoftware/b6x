import { refuseEvent } from '../../events.ts'
import { isKeyTaken } from '../../focus.ts'
import { startMotion } from '../../motion.ts'
import {
  SLOP,
  watchDoublePress,
  watchPinch
} from '../../touch.ts'

// The largest a person may make a picture, in times of its whole size
const MAX = 4
// As large as a double press makes it
const NEAR = 2.5
// So near the whole size a step has come to it: four notches of a wheel and four back make 1.0000000000000004
const HAIR = 1e-9
// How many times larger a key makes it
const ZOOMS: Record<string, number | undefined> = {
  '+': 2,
  // The same key without Shift
  '=': 2,
  '-': 0.5
}
// How far an arrow moves it, in pixels
const WAY = 80
const WAYS: Record<string, [x: number, y: number] | undefined> = {
  ArrowLeft: [-WAY, 0],
  ArrowRight: [WAY, 0],
  ArrowUp: [0, -WAY],
  ArrowDown: [0, WAY]
}
// How far a wheel goes to make it e times larger, in pixels
const WHEEL_WAY = 100
// A notch of a wheel is a lot more than a step of a trackpad, and counts as so much
const NOTCH = 30
// How much of the area is seen when it is as good as gone
const GLIMPSE = 0.01

export interface ZoomOptions {
  /**
   * The smallest a person may make the picture, in times of its whole size: 1 by default. With less it may
   * stand smaller, in the middle.
   */
  minZoom?: number
  /**
   * The largest they may make it, 4 by default.
   */
  maxZoom?: number
  /**
   * As large as a double press makes it, 2.5 by default.
   */
  doublePressZoom?: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

// The picture along one side of the area, taken by a point, or by the middle of the area. It answers how
// far the middle of the picture goes from where it is, so many times larger, as that point goes
function getSide(areaStart: number, areaSize: number, start: number, size: number, from = areaStart + areaSize / 2) {
  const middle = start + size / 2
  const areaMiddle = areaStart + areaSize / 2
  const getShift = (times: number, to = from) => to - (from - middle) * times - middle

  return {
    getShift,
    // Where it may rest: in the middle while it is smaller than the area, and with no gap at the edges
    // once it is larger
    getRest(times: number, to?: number) {
      const spare = Math.max(0, (size * times - areaSize) / 2)

      return clamp(getShift(times, to), areaMiddle - spare - middle, areaMiddle + spare - middle)
    }
  }
}

// A mouse moves what is larger than the area by the point it has taken it at
function watchDrag(area: HTMLElement) {
  const controller = new AbortController()
  const { signal } = controller
  let held: [x: number, y: number] | undefined
  // Whether it was larger as the mouse has taken it
  let zoomed = false
  let dragged = false

  area.addEventListener('pointerdown', ({ pointerType, button, clientX, clientY }) => {
    dragged = false
    zoomed = 'zoomed' in area.dataset
    held = pointerType === 'mouse' && !button
      ? [area.scrollLeft + clientX, area.scrollTop + clientY]
      : undefined
  }, {
    signal
  })
  area.addEventListener('pointermove', ({ pointerId, buttons, clientX, clientY }) => {
    if (held && buttons) {
      const left = held[0] - clientX
      const top = held[1] - clientY

      dragged ||= Math.hypot(left - area.scrollLeft, top - area.scrollTop) > SLOP

      if (dragged && zoomed) {
        // Not before: a press would come to the area, and not to what is under it
        area.setPointerCapture(pointerId)
        area.scrollTo({
          left,
          top,
          behavior: 'instant'
        })
      }
    }
  }, {
    signal
  })
  // The browser's own drag of a picture
  area.addEventListener('dragstart', (event) => {
    if (held && zoomed) {
      event.preventDefault()
    }
  }, {
    signal
  })
  // The end of a drag is no press. While the picture is whole nothing moves under the mouse, and the browser tells the
  // area of a press that has gone from one thing in it to another. A button in it is pressed wherever on it the mouse
  // has gone
  area.addEventListener('click', (event) => {
    if (dragged && (zoomed || event.target === area)) {
      refuseEvent(event)
    }

    dragged = false
  }, {
    capture: true,
    signal
  })

  return () => controller.abort()
}

/**
 * Zoom the picture of an area by a pinch, a double press, the keys + and -, and a wheel with Ctrl, which
 * is how a trackpad tells of a pinch. Zoomed in it scrolls, by the arrows and under a mouse too, and the
 * area has `data-zoomed`. It is whole again once the area is out of sight or of another size. Its motion
 * is the transition that the application gives `scale` and `translate` of the picture.
 * @param area - The area. Its first child is the picture, or a `<picture>` with it.
 * @param getOptions - Asked at each zoom, so the limits may change, and the picture stays as it is then.
 * @returns A function that stops it.
 */
export function watchZoom(area: HTMLElement, getOptions: () => ZoomOptions) {
  const controller = new AbortController()
  const { signal } = controller
  // How large it is, or will be once it lands
  let zoom = 1
  let seen = false
  // Lays the picture out as it is drawn, once it has come there
  let land: (() => void) | undefined
  // Takes the picture by a point of the window. Until it lands it is only drawn elsewhere, over its place:
  // to lay it out at each step would be too slow for a phone
  const grab = (fromX?: number, fromY?: number) => {
    land?.()

    // Of a `<picture>` it is the image in it: that draws nothing itself
    const picture = area.querySelector<HTMLElement>(':scope > picture:first-child > img')
      ?? area.firstElementChild as HTMLElement | null

    // There is none, or it has not loaded. One that has been zoomed has, and is hidden
    if (!picture || (zoom === 1 && !picture.clientWidth)) {
      return
    }

    const { style } = picture
    const rect = picture.getBoundingClientRect()
    const { left, top } = area.getBoundingClientRect()
    const across = getSide(left + area.clientLeft, area.clientWidth, rect.left, rect.width, fromX)
    const down = getSide(top + area.clientTop, area.clientHeight, rect.top, rect.height, fromY)
    const draw = (times: number, x: number, y: number) => {
      style.scale = `${times}`
      style.translate = `${x}px ${y}px`
    }

    // On a layer of its own it is not drawn again at each step
    style.willChange = 'scale, translate'

    return {
      onMove(times: number, x: number, y: number) {
        style.transition = 'none'
        draw(times, across.getShift(times, x), down.getShift(times, y))
      },
      // Told 0 times, it is whole again, whatever the limits
      onEnd(wanted: number, x?: number, y?: number) {
        const {
          minZoom = 1,
          maxZoom = MAX
        } = getOptions()
        const next = wanted ? clamp(zoom * wanted, minZoom, maxZoom) : 1
        const times = next / zoom
        const landing = () => {
          land = undefined
          style.transition = 'none'

          const drawn = picture.getBoundingClientRect()
          const width = next === 1 ? '' : `${drawn.width}px`
          const height = next === 1 ? '' : `${drawn.height}px`

          style.scale = ''
          style.translate = ''
          style.willChange = ''
          // The two are stronger than any other size, be it larger or smaller
          style.minWidth = width
          style.maxWidth = width
          style.minHeight = height
          style.maxHeight = height

          const placed = picture.getBoundingClientRect()

          // Not by `scrollBy`, which Safari 18 does twice
          area.scrollTo({
            left: area.scrollLeft + placed.left - drawn.left,
            top: area.scrollTop + placed.top - drawn.top,
            behavior: 'instant'
          })
          style.transition = ''
        }

        zoom = next
        land = landing
        area.toggleAttribute('data-zoomed', next > 1)
        startMotion(picture, () => {
          style.transition = ''
          draw(times, across.getRest(times, x), down.getRest(times, y))
        }, () => {
          // Not where it has been taken again since
          if (land === landing) {
            landing()
          }
        })
      }
    }
  }
  const zoomBy = (times: number, x?: number, y?: number) => {
    // A step stops at the whole size and does not pass it: the keys have no other way back to it
    const isThere = zoom !== 1 && (zoom - 1) * (zoom * times - 1) < HAIR

    grab(x, y)?.onEnd(isThere ? 0 : times, x, y)
  }
  const reset = () => {
    if (zoom !== 1) {
      zoomBy(0)
    }
  }
  const sizes = new ResizeObserver(reset)
  const sight = new IntersectionObserver((entries) => {
    const { intersectionRatio } = entries.at(-1)!

    seen = intersectionRatio > 0.5

    if (intersectionRatio < GLIMPSE) {
      reset()
    }
  }, {
    threshold: [GLIMPSE, 0.5]
  })
  const stopPinch = watchPinch(area, grab)
  const stopPress = watchDoublePress(area, ({ clientX, clientY }) => {
    const { doublePressZoom = NEAR } = getOptions()

    zoomBy(zoom === 1 ? doublePressZoom : 0, clientX, clientY)
  })
  const stopDrag = watchDrag(area)

  // Not the box inside of its scrollbars, which come as it is zoomed
  sizes.observe(area, {
    box: 'border-box'
  })
  sight.observe(area)
  area.addEventListener('wheel', (event) => {
    if (event.ctrlKey) {
      event.preventDefault()
      zoomBy(Math.exp(clamp(-event.deltaY, -NOTCH, NOTCH) / WHEEL_WAY), event.clientX, event.clientY)
    }
  }, {
    passive: false,
    signal
  })
  document.addEventListener('keydown', (event) => {
    if (!seen || isKeyTaken(area, event)) {
      return
    }

    const times = ZOOMS[event.key]
    const way = WAYS[event.key]

    if (times) {
      zoomBy(times)
    } else if (way && zoom > 1) {
      land?.()

      const { scrollLeft, scrollTop } = area

      area.scrollTo({
        left: scrollLeft + way[0],
        top: scrollTop + way[1],
        behavior: 'instant'
      })

      // At its edge the key goes on to a carousel around, but not one that is held since before that
      if (event.repeat || scrollLeft !== area.scrollLeft || scrollTop !== area.scrollTop) {
        event.preventDefault()
      }
    }
  }, {
    signal
  })

  return () => {
    sizes.disconnect()
    sight.disconnect()
    stopPinch()
    stopPress()
    stopDrag()
    controller.abort()
  }
}
