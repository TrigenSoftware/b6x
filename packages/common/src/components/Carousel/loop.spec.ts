import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi
} from 'vitest'
import {
  append,
  drawPage,
  get
} from '../../page.mock.ts'
import { touch } from '../../touch.mock.ts'
import { watchCarousel } from './carousel.ts'
import { loopPages } from './loop.ts'
import styles from './Carousel.module.css'

const WIDTH = 300
const PAGE = '<p style="block-size: 100px; margin: 0"></p>'
const STYLES = `
  <style>
    [data-smooth] { scroll-behavior: smooth }
    [data-held] { scroll-snap-type: none !important }
  </style>
`

describe('common', () => {
  describe('components', () => {
    describe('Carousel', () => {
      describe('loop', () => {
        afterEach(() => {
          document.body.replaceChildren()
          vi.restoreAllMocks()
        })

        describe('loopPages', () => {
          // A carousel in a loop, with so many pages, once it is drawn. `data-smooth` makes it scroll smoothly,
          // and `data-held` lets it stand between two pages, as under a finger
          async function show(pages: number, attributes = '') {
            const onTurn = vi.fn<(index: number) => void>()

            append(`
              ${STYLES}
              <div id="carousel" class="${styles.root}" style="inline-size: ${WIDTH}px" data-loop ${attributes}>
                ${PAGE.repeat(pages)}
              </div>
            `)

            const carousel = get('carousel')
            const children = Array.from(carousel.children)
            const [turn, stop] = watchCarousel(carousel, onTurn, loopPages)
            const getAside = (page: Element) => page.getBoundingClientRect().left - carousel.getBoundingClientRect().left

            onTestFinished(stop)
            await drawPage()

            return {
              carousel,
              onTurn,
              turn,
              stop,
              // The pages from left to right, by the numbers that they have come with
              getRow: () => Array.from(carousel.children)
                .toSorted((a, b) => getAside(a) - getAside(b))
                .map(page => children.indexOf(page)),
              // The one in view
              getSeen: () => children.findIndex(page => page.isConnected && getAside(page) === 0),
              // As a finger, a wheel or a screen reader does
              async scrollBy(left: number) {
                carousel.scrollBy({
                  left,
                  behavior: 'instant'
                })
                await drawPage()
              }
            }
          }

          function press(target: Element, key: string) {
            target.dispatchEvent(new KeyboardEvent('keydown', {
              key,
              bubbles: true,
              cancelable: true
            }))
          }

          function wheel(target: Element, deltaX: number) {
            target.dispatchEvent(new WheelEvent('wheel', {
              deltaX
            }))
          }

          it('should have pages on both sides of the one in view, and copy none', async () => {
            const {
              carousel,
              turn,
              getRow,
              getSeen
            } = await show(5)
            const pages = Array.from(carousel.children)

            expect(getSeen()).toBe(0)
            expect(getRow()).toEqual([3, 4, 0, 1, 2])

            turn(4)
            await drawPage()

            expect(getSeen()).toBe(4)
            expect(getRow()).toEqual([2, 3, 4, 0, 1])
            // The way that a screen reader and Tab go through them
            expect(Array.from(carousel.children)).toEqual(pages)
          })

          it('should keep its pages in one row, each as large as it is', async () => {
            const { carousel } = await show(3)

            carousel.style.blockSize = '200px'
            carousel.innerHTML = '<p style="margin: 0"><b style="display: block; block-size: 500px; inline-size: 500px"></b></p>'.repeat(3)
            await drawPage()

            const { top } = carousel.getBoundingClientRect()

            for (const page of carousel.children) {
              expect(page.getBoundingClientRect()).toMatchObject({
                top,
                width: WIDTH,
                height: 200
              })
            }
          })

          it('should ask for the first page after the last one at an arrow, and the other way round', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = await show(3)

            press(carousel, 'ArrowLeft')

            expect(onTurn).toHaveBeenLastCalledWith(2)

            turn(2)
            await drawPage()
            press(carousel, 'ArrowRight')

            expect(onTurn).toHaveBeenLastCalledWith(0)
          })

          it('should turn by the short way round, and tell nobody of it', async () => {
            const {
              carousel,
              onTurn,
              turn,
              getSeen
            } = await show(5)
            const start = carousel.scrollLeft

            turn(4)
            await drawPage()

            expect(getSeen()).toBe(4)
            expect(carousel.scrollLeft).toBe(start - WIDTH)

            turn(1)
            await drawPage()

            expect(getSeen()).toBe(1)
            expect(carousel.scrollLeft).toBe(start + WIDTH)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should go on the same way as one turn takes over another', async () => {
            const {
              carousel,
              turn,
              getSeen
            } = await show(3, 'data-smooth')
            const start = carousel.scrollLeft

            turn(1)
            await drawPage()
            // It would be nearer on the other side
            turn(2)
            await vi.waitFor(() => expect(getSeen()).toBe(2))

            expect(carousel.scrollLeft).toBe(start + 2 * WIDTH)
          })

          it('should leave its pages as they are on its way', async () => {
            const {
              turn,
              getRow,
              scrollBy
            } = await show(5, 'data-smooth')

            turn(2)
            turn(4)
            await scrollBy(WIDTH)

            // Round the second page the last one would be on its other side
            expect(getRow()).toEqual([0, 1, 2, 3, 4])
          })

          it('should be held by no page on its way, but by one as it is there or a person takes it', async () => {
            const {
              carousel,
              turn
            } = await show(3, 'data-smooth')
            const getSnapping = () => getComputedStyle(carousel).scrollSnapType
            const onTheWay = new Set<string>()

            carousel.addEventListener('scroll', () => onTheWay.add(getSnapping()))
            turn(1)
            // The end of the scroll before may be late
            carousel.dispatchEvent(new Event('scrollend'))
            await drawPage()

            expect(getSnapping()).toBe('none')

            await vi.waitFor(() => expect(getSnapping()).toBe('x mandatory'))

            // Chrome 134 sticks at a page that holds it before the scroll has ended
            expect(onTheWay).toEqual(new Set(['none']))

            turn(2)
            await drawPage()

            expect(getSnapping()).toBe('none')

            touch(carousel, 'touchstart', 0, [0])

            expect(getSnapping()).toBe('x mandatory')

            turn(0)
            await drawPage()

            expect(getSnapping()).toBe('none')

            wheel(carousel, 1)

            expect(getSnapping()).toBe('x mandatory')
          })

          it('should be held by one where the browser does not tell of the end of a scroll', async () => {
            const onScrollEnd = (event: Event) => event.stopPropagation()

            vi.stubGlobal('onscrollend', undefined)
            // oxlint-disable-next-line typescript/no-dynamic-delete -- as in Safari 18
            delete (window as Partial<Window>).onscrollend
            window.addEventListener('scrollend', onScrollEnd, true)
            onTestFinished(() => {
              vi.unstubAllGlobals()
              window.removeEventListener('scrollend', onScrollEnd, true)
            })

            const {
              carousel,
              turn,
              getSeen
            } = await show(3, 'data-smooth')

            turn(1)
            await drawPage()

            expect(getComputedStyle(carousel).scrollSnapType).toBe('none')

            await vi.waitFor(() => expect(getSeen()).toBe(1))
            await drawPage()

            expect(getComputedStyle(carousel).scrollSnapType).toBe('x mandatory')
          })

          it('should let a person go round and round, either way', async () => {
            const {
              onTurn,
              turn,
              getSeen,
              scrollBy
            } = await show(3)
            const seen: number[] = []

            onTurn.mockImplementation(turn)

            for (const way of [1, 1, 1, 1, -1, -1, -1, -1, -1]) {
              await scrollBy(way * WIDTH)
              seen.push(getSeen())
            }

            expect(seen).toEqual([1, 2, 0, 1, 0, 2, 1, 0, 2])
            expect(onTurn.mock.calls.flat()).toEqual(seen)
          })

          it('should put the next page there while a finger still holds it', async () => {
            const {
              carousel,
              getRow,
              scrollBy
            } = await show(3, 'data-held')

            touch(carousel, 'touchstart', 0, [0])
            await scrollBy(100)

            expect(getRow()).toEqual([2, 0, 1])

            await scrollBy(100)

            expect(getRow()).toEqual([0, 1, 2])
          })

          it('should let a finger take it no further than to the next page', async () => {
            const {
              carousel,
              scrollBy
            } = await show(3, 'data-held')
            const getStops = () => Array.from(carousel.children, page => getComputedStyle(page).scrollSnapAlign)
            const stops: string[][] = []

            touch(carousel, 'touchstart', 0, [0])
            carousel.addEventListener('scroll', () => stops.push(getStops()), {
              once: true
            })
            await scrollBy(200)

            // The third one has come after the second, and the finger is still on its way
            expect(stops).toEqual([['center', 'center', 'none']])

            // The next scroll is that of no finger, such as one that follows focus
            carousel.addEventListener('scroll', () => stops.push(getStops()), {
              once: true
            })
            await scrollBy(100)

            expect(stops[1]).toEqual(['center', 'center', 'center'])
          })

          it('should put the next page there after a wheel once its scroll has ended at a page', async () => {
            const {
              carousel,
              getRow,
              scrollBy
            } = await show(3, 'data-held')
            const rows: number[][] = []

            touch(carousel, 'touchstart', 0, [0])
            wheel(carousel, 1)
            await scrollBy(200)

            expect(getRow()).toEqual([2, 0, 1])

            carousel.addEventListener('scroll', () => rows.push(getRow()))
            await scrollBy(100)

            // Safari would go elsewhere
            expect(rows).toEqual([[2, 0, 1]])
            expect(getRow()).toEqual([0, 1, 2])
          })

          it('should put it there once it stands after a turn of its owner too', async () => {
            const {
              carousel,
              turn,
              getRow,
              scrollBy
            } = await show(3, 'data-held')

            touch(carousel, 'touchstart', 0, [0])
            turn(1)
            await drawPage()
            await scrollBy(200)

            expect(getRow()).toEqual([0, 1, 2])

            await scrollBy(100)

            expect(getRow()).toEqual([1, 2, 0])
          })

          it('should bring the other of two pages from where an arrow points, whichever way it came', async () => {
            const {
              carousel,
              onTurn,
              turn,
              getSeen
            } = await show(2)
            const start = carousel.scrollLeft
            const pages: number[] = []

            onTurn.mockImplementation(turn)

            for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) {
              press(carousel, key)
              await drawPage()
              pages.push((carousel.scrollLeft - start) / WIDTH)
            }

            expect(pages).toEqual([1, 2, 1, 0, -1])
            expect(getSeen()).toBe(1)
          })

          it('should bring the other of two pages from the next side as its owner turns it', async () => {
            const {
              carousel,
              turn
            } = await show(2)
            const start = carousel.scrollLeft

            press(carousel, 'ArrowLeft')
            turn(1)
            await drawPage()
            turn(0)
            await drawPage()

            expect(carousel.scrollLeft).toBe(start)

            turn(1)
            await drawPage()

            expect(carousel.scrollLeft).toBe(start + WIDTH)
          })

          it('should have the other of two pages where a finger or a wheel goes', async () => {
            const {
              carousel,
              getRow,
              scrollBy
            } = await show(2, 'data-held')

            expect(getRow()).toEqual([0, 1])

            touch(carousel, 'touchstart', 0, [0])
            await scrollBy(-10)

            expect(getRow()).toEqual([1, 0])

            await scrollBy(20)

            expect(getRow()).toEqual([0, 1])

            await scrollBy(-10)
            wheel(carousel, -1)

            expect(getRow()).toEqual([1, 0])

            wheel(carousel, 1)

            expect(getRow()).toEqual([0, 1])
          })

          it('should have it there from right to left too', async () => {
            const {
              carousel,
              getRow,
              scrollBy
            } = await show(2, 'data-held dir="rtl"')

            touch(carousel, 'touchstart', 0, [0])
            await scrollBy(-10)

            expect(getRow()).toEqual([1, 0])

            await scrollBy(20)

            expect(getRow()).toEqual([0, 1])
          })

          it('should leave the other of two pages where it is as one stands', async () => {
            const {
              turn,
              getRow,
              scrollBy
            } = await show(2)

            await scrollBy(WIDTH)

            expect(getRow()).toEqual([0, 1])

            turn(1)

            expect(getRow()).toEqual([0, 1])
          })

          it('should turn one page nowhere, and have no room to pull it to', async () => {
            const {
              carousel,
              onTurn,
              turn,
              getSeen,
              scrollBy
            } = await show(1, 'data-held')

            // The end of the row would take a gap
            carousel.style.gap = '8px'
            press(carousel, 'ArrowRight')
            press(carousel, 'ArrowLeft')
            turn(0)
            await scrollBy(10)

            expect(getSeen()).toBe(0)

            touch(carousel, 'touchstart', 0, [0])
            await scrollBy(-10)

            expect(getSeen()).toBe(0)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should go on once another page comes, and stand again once it is alone', async () => {
            const {
              carousel,
              onTurn,
              turn,
              getSeen
            } = await show(1)

            carousel.insertAdjacentHTML('beforeend', PAGE)
            await drawPage()

            expect(getSeen()).toBe(0)

            press(carousel, 'ArrowLeft')

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)

            turn(1)
            await drawPage()
            turn(0)
            await drawPage()
            carousel.lastElementChild!.remove()
            await drawPage()

            expect(getSeen()).toBe(0)
            expect(carousel.scrollWidth).toBe(WIDTH)
          })

          it('should go from right to left where the words do', async () => {
            const {
              carousel,
              onTurn,
              turn,
              getRow,
              getSeen,
              scrollBy
            } = await show(3, 'dir="rtl"')

            expect(getSeen()).toBe(0)
            expect(getRow()).toEqual([1, 0, 2])

            press(carousel, 'ArrowRight')

            expect(onTurn).toHaveBeenLastCalledWith(2)

            turn(2)
            await drawPage()

            expect(getSeen()).toBe(2)

            await scrollBy(-WIDTH)

            expect(onTurn).toHaveBeenLastCalledWith(0)
            expect(getSeen()).toBe(0)
          })

          it('should keep the page in view as others come and go', async () => {
            const {
              carousel,
              onTurn,
              turn,
              getRow,
              getSeen
            } = await show(4)

            turn(1)
            await drawPage()
            carousel.firstElementChild!.remove()
            turn(0)
            await drawPage()

            expect(getSeen()).toBe(1)
            expect(getRow()).toEqual([3, 1, 2])

            carousel.insertAdjacentHTML('afterbegin', PAGE)
            turn(1)
            await drawPage()

            expect(getSeen()).toBe(1)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should be snapped to none of its pages as it measures them, or Safari would go to another one', async () => {
            const {
              carousel,
              turn
            } = await show(4)
            const { get: getOffset } = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetLeft')!
            const snapping: string[] = []

            vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function measure(this: HTMLElement) {
              snapping.push(getComputedStyle(carousel).scrollSnapType)

              return getOffset!.call(this) as number
            })
            carousel.insertAdjacentHTML('afterbegin', PAGE)
            turn(1)

            expect(snapping[0]).toBe('none')

            await drawPage()
            snapping.length = 0
            carousel.lastElementChild!.remove()
            await drawPage()

            expect(snapping[0]).toBe('none')
          })

          it('should have a page in view as that one goes, and as the first ones come', async () => {
            const {
              carousel,
              turn,
              getSeen
            } = await show(3)

            turn(1)
            await drawPage()
            carousel.children[1].remove()
            await drawPage()

            expect(getSeen()).toBe(2)

            carousel.replaceChildren()
            await drawPage()
            turn(2)
            carousel.innerHTML = PAGE.repeat(3)
            await drawPage()

            expect(carousel.children[2].getBoundingClientRect().left).toBe(carousel.getBoundingClientRect().left)
          })

          it('should begin the row anew, and unseen, once it has gone far', async () => {
            const count = 101
            const {
              carousel,
              turn,
              getSeen
            } = await show(count)
            const start = carousel.scrollLeft
            let page = 0

            for (let step = 0; step < 10; step++) {
              page = (page + 50) % count
              turn(page)
              await drawPage()
            }

            expect(carousel.scrollLeft).toBe(start + 500 * WIDTH)

            carousel.style.scrollBehavior = 'smooth'
            turn((page + 1) % count)
            await drawPage()

            expect(carousel.scrollLeft).toBe(start + WIDTH)
            expect(getSeen()).toBe((page + 1) % count)
          })

          it('should leave the pages alone once stopped', async () => {
            const {
              carousel,
              stop,
              getRow,
              scrollBy
            } = await show(3, 'data-held')

            stop()
            touch(carousel, 'touchstart', 0, [0])
            await scrollBy(WIDTH)
            wheel(carousel, 1)

            expect(getRow()).toEqual([2, 0, 1])
          })
        })
      })
    })
  })
})
