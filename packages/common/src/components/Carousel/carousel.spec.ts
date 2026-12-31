import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  drawPage,
  get
} from '@b6x/test/page'
import { touch } from '@b6x/test/touch'
import { watchCarousel } from './carousel.ts'
import styles from './Carousel.module.css'

const PAGE = '<p style="block-size: 100px; margin: 0"></p>'

describe('common', () => {
  describe('components', () => {
    describe('Carousel', () => {
      describe('carousel', () => {
        afterEach(() => {
          document.body.replaceChildren()
          vi.useRealTimers()
        })

        describe('watchCarousel', () => {
          // A carousel 300 pixels wide, with so many pages
          function show(pages = 4, attributes = '') {
            const onTurn = vi.fn<(index: number) => void>()

            append(`
              <div id="carousel" class="${styles.root} custom" style="inline-size: 300px" tabindex="0" ${attributes}>
                ${PAGE.repeat(pages)}
              </div>
            `)

            const carousel = get('carousel')
            const [turn, stop] = watchCarousel(carousel, onTurn)

            onTestFinished(stop)

            return {
              carousel,
              onTurn,
              turn,
              stop
            }
          }

          // As a finger, a wheel or a screen reader does
          async function scroll(carousel: Element, left: number) {
            carousel.scrollTo({
              left,
              behavior: 'instant'
            })
            await drawPage()
          }

          function press(target: Element, key: string) {
            const event = new KeyboardEvent('keydown', {
              key,
              bubbles: true,
              cancelable: true
            })

            target.dispatchEvent(event)

            return event.defaultPrevented
          }

          it('should make each page as wide as it is, whatever is in it', () => {
            const { carousel } = show()

            carousel.children[1].innerHTML = '<div style="inline-size: 500px"></div>'

            expect(carousel.children[1].clientWidth).toBe(300)
          })

          it('should stand at the page that its owner says, and tell nobody of it', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            turn(2)
            await drawPage()

            expect(carousel.scrollLeft).toBe(600)

            turn(1)
            await drawPage()

            expect(carousel.scrollLeft).toBe(300)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should be there at once at first, however it scrolls after that', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show(4, 'data-smooth')

            append('<style>[data-smooth] { scroll-behavior: smooth }</style>')
            turn(3)
            await drawPage()

            expect(carousel.scrollLeft).toBe(900)

            turn(0)
            await drawPage()

            expect(carousel.scrollLeft).toBeGreaterThan(300)

            await vi.waitFor(() => expect(carousel.scrollLeft).toBe(0))

            // Not of the pages on its way either
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should stand there once the page has come', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show(0)

            turn(2)
            await drawPage()
            carousel.innerHTML = PAGE.repeat(4)
            await drawPage()

            expect(carousel.scrollLeft).toBe(600)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should stand there once the first of its pages fills, wherever Safari has gone as it does', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show(0)

            carousel.innerHTML = '<div></div>'.repeat(4)
            turn(1)
            await drawPage()
            carousel.children[2].innerHTML = PAGE
            carousel.scrollLeft = 900
            await drawPage()

            expect(carousel.scrollLeft).toBe(300)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should show the same page as others come before it, and its owner says where it is', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            carousel.style.scrollBehavior = 'smooth'
            turn(1)
            await drawPage()

            const page = carousel.children[1]

            carousel.insertAdjacentHTML('afterbegin', PAGE.repeat(2))
            turn(3)
            await drawPage()

            expect(carousel.children[3]).toBe(page)
            expect(carousel.scrollLeft).toBe(900)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should know its pages while it is drawn smaller, as in a dialog that grows as it opens', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            carousel.style.scale = '0'
            turn(2)
            await drawPage()

            expect(carousel.scrollLeft).toBe(600)

            carousel.style.scale = ''
            await scroll(carousel, 900)

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(3)
          })

          it('should know a page that is an `<svg>` too', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            carousel.innerHTML = '<svg viewBox="0 0 10 10"></svg>'.repeat(4)
            turn(2)
            await drawPage()

            expect(carousel.scrollLeft).toBe(600)

            await scroll(carousel, 900)

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(3)
          })

          it('should tell of a page that a person turns it to, once', async () => {
            const {
              carousel,
              onTurn
            } = show()

            await drawPage()
            await scroll(carousel, 300)

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)
          })

          it('should tell of it after a turn of its owner too', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            await drawPage()
            turn(1)
            await drawPage()
            await scroll(carousel, 600)

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(2)
          })

          it('should tell of the page that a person stops it at, by a finger or a wheel, on its way', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show(4, 'data-smooth')

            append('<style>[data-smooth] { scroll-behavior: smooth }</style>')
            await drawPage()
            turn(3)
            await drawPage()
            touch(carousel, 'touchstart', 0, [0])
            await scroll(carousel, 300)

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)

            turn(1)
            turn(3)
            await drawPage()
            carousel.dispatchEvent(new WheelEvent('wheel'))
            await scroll(carousel, 600)

            expect(onTurn).toHaveBeenLastCalledWith(2)
          })

          it('should leave the scroll of a person alone as its owner takes the turn', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            // A finger holds it between two pages
            carousel.style.scrollSnapType = 'none'
            await drawPage()
            await scroll(carousel, 200)

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)

            turn(1)
            await drawPage()

            expect(carousel.scrollLeft).toBe(200)
          })

          it('should tell of the last page when that of its owner has gone, and of none when there is none', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            turn(3)
            await drawPage()
            carousel.lastElementChild!.remove()
            await drawPage()

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(2)

            turn(2)
            carousel.replaceChildren()
            await drawPage()

            expect(onTurn).toHaveBeenCalledOnce()
          })

          it('should go back from a page that its owner does not take', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            vi.useFakeTimers({
              toFake: ['setTimeout', 'clearTimeout']
            })
            turn(1)
            await drawPage()
            await scroll(carousel, 600)
            vi.advanceTimersByTime(900)
            await drawPage()

            expect(carousel.scrollLeft).toBe(600)

            vi.advanceTimersByTime(100)
            await drawPage()

            expect(carousel.scrollLeft).toBe(300)
            expect(onTurn).toHaveBeenCalledExactlyOnceWith(2)

            await scroll(carousel, 600)
            // It may be a moment late
            vi.advanceTimersByTime(900)
            turn(2)
            vi.advanceTimersByTime(1000)
            await drawPage()

            expect(carousel.scrollLeft).toBe(600)
          })

          it('should give its owner as long for each turn', async () => {
            const {
              carousel,
              onTurn
            } = show()

            vi.useFakeTimers({
              toFake: ['setTimeout', 'clearTimeout']
            })
            await drawPage()
            await scroll(carousel, 300)
            vi.advanceTimersByTime(900)
            await scroll(carousel, 600)
            vi.advanceTimersByTime(900)
            await drawPage()

            expect(onTurn.mock.calls).toEqual([[1], [2]])
            expect(carousel.scrollLeft).toBe(600)
          })

          it('should stay at a page that its owner has not taken yet, as others come after it', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            await drawPage()
            await scroll(carousel, 300)
            carousel.insertAdjacentHTML('beforeend', PAGE)
            await drawPage()

            expect(carousel.scrollLeft).toBe(300)

            turn(1)
            await drawPage()

            expect(carousel.scrollLeft).toBe(300)
            expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)
          })

          it('should keep its page as its width changes', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show()

            turn(2)
            await drawPage()
            // Not every browser keeps the page itself, and it tells of a scroll before it does of the width
            carousel.style.scrollSnapType = 'none'
            carousel.style.inlineSize = '200px'
            carousel.dispatchEvent(new Event('scroll'))
            await drawPage()

            expect(carousel.scrollLeft).toBe(400)
            expect(onTurn).not.toHaveBeenCalled()
          })

          it('should leave alone a finger as it grows higher, and as pages come after its own', async () => {
            const { carousel } = show()

            // The finger holds it between two pages
            carousel.style.scrollSnapType = 'none'
            await drawPage()
            await scroll(carousel, 40)
            carousel.style.blockSize = '200px'
            carousel.insertAdjacentHTML('beforeend', PAGE)
            await drawPage()

            expect(carousel.scrollLeft).toBe(40)
          })

          it('should let a finger take it no further than to the next page', async () => {
            const {
              carousel,
              turn
            } = show(5)
            const getStops = () => Array.from(carousel.children, page => getComputedStyle(page).scrollSnapAlign)

            turn(1)
            await drawPage()
            touch(carousel, 'touchstart', 0, [0])

            expect(getStops()).toEqual(['center', 'center', 'center', 'none', 'none'])

            await scroll(carousel, 600)

            expect(getStops()).toEqual(['center', 'center', 'center', 'center', 'center'])
          })

          it('should go to any page after a finger that has only pressed', async () => {
            const {
              carousel,
              turn
            } = show(5)

            await drawPage()
            touch(carousel, 'touchstart', 0, [0])
            turn(4)
            await drawPage()

            expect(carousel.scrollLeft).toBe(1200)

            touch(carousel, 'touchstart', 16, [0])
            carousel.dispatchEvent(new WheelEvent('wheel'))
            await scroll(carousel, 0)

            expect(carousel.scrollLeft).toBe(0)
          })

          it('should ask for the page beside it at an arrow, and turn when its owner says so', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show(2)

            expect(press(carousel, 'ArrowRight')).toBe(true)

            await drawPage()

            expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)
            expect(carousel.scrollLeft).toBe(0)

            turn(1)
            await drawPage()

            expect(carousel.scrollLeft).toBe(300)

            // There is none, but the page around does not scroll instead
            expect(press(carousel, 'ArrowRight')).toBe(true)
            expect(onTurn).toHaveBeenCalledOnce()

            press(carousel, 'ArrowLeft')

            expect(onTurn).toHaveBeenLastCalledWith(0)
          })

          it('should leave other keys alone, and those of what is not in it', () => {
            const {
              carousel,
              onTurn
            } = show()

            expect(press(carousel, 'ArrowDown')).toBe(false)
            expect(press(document.body, 'ArrowRight')).toBe(false)
            expect(onTurn).not.toHaveBeenCalled()
          })

          describe('with a button in each page, and the neighbours seen at the edges', () => {
            // The browser has that long to bring it into view
            async function settle() {
              await new Promise(resolve => setTimeout(resolve, 150))
              await drawPage()
            }

            // Half of the button of the next page is seen
            async function showPeeking() {
              const result = show(4, 'data-peeking')
              const { carousel } = result

              append('<style>[data-peeking] { box-sizing: border-box; padding-inline: 32px }</style>')
              carousel.insertAdjacentHTML('beforebegin', '<button id="before">Before</button>')

              for (const page of carousel.children) {
                page.innerHTML = '<button style="inline-size: 64px">Water</button>'
              }

              await drawPage()

              return {
                ...result,
                getButton: (page: number) => carousel.children[page].firstElementChild as HTMLElement
              }
            }

            it('should turn to the page that Tab goes to', async () => {
              const {
                carousel,
                onTurn,
                getButton
              } = await showPeeking()

              await userEvent.click(get('before'))
              await userEvent.tab()
              await settle()

              expect(carousel).toHaveFocus()

              await userEvent.tab()
              await settle()

              expect(getButton(0)).toHaveFocus()
              expect(onTurn).not.toHaveBeenCalled()

              await userEvent.tab()
              await settle()

              expect(getButton(1)).toHaveFocus()
              expect(onTurn).toHaveBeenCalledExactlyOnceWith(1)
            })

            it('should not move under a mouse that presses one', async () => {
              const {
                onTurn,
                getButton
              } = await showPeeking()

              await userEvent.click(getButton(0))
              await userEvent.click(getButton(1), {
                position: {
                  x: 10,
                  y: 5
                }
              })
              await settle()

              expect(getButton(1)).toHaveFocus()
              expect(onTurn).not.toHaveBeenCalled()
            })

            it('should stay where it is as focus comes back with the window', async () => {
              const {
                onTurn,
                turn,
                getButton
              } = await showPeeking()

              await userEvent.tab()
              getButton(2).focus({
                preventScroll: true
              })
              await settle()
              turn(0)
              await settle()
              onTurn.mockClear()
              // As the browser tells of it then
              getButton(2).dispatchEvent(new FocusEvent('focusin', {
                bubbles: true
              }))
              await settle()

              expect(getButton(2).matches(':focus-visible')).toBe(true)
              expect(onTurn).not.toHaveBeenCalled()
            })

            it('should not hear of focus once stopped', async () => {
              const {
                onTurn,
                stop,
                getButton
              } = await showPeeking()

              await userEvent.click(get('before'))
              await userEvent.tab()
              getButton(1).focus()
              stop()
              await settle()

              expect(getButton(1).matches(':focus-visible')).toBe(true)
              expect(onTurn).not.toHaveBeenCalled()
            })
          })

          it('should go from right to left where the words do', async () => {
            const {
              carousel,
              onTurn,
              turn
            } = show(4, 'dir="rtl"')

            turn(1)
            await drawPage()

            expect(carousel.scrollLeft).toBe(-300)

            press(carousel, 'ArrowLeft')

            expect(onTurn).toHaveBeenLastCalledWith(2)

            press(carousel, 'ArrowRight')

            expect(onTurn).toHaveBeenLastCalledWith(0)

            await scroll(carousel, -900)

            expect(onTurn).toHaveBeenLastCalledWith(3)
          })

          it('should hear nothing once stopped', async () => {
            const {
              carousel,
              onTurn,
              stop
            } = show()

            vi.useFakeTimers({
              toFake: ['setTimeout', 'clearTimeout']
            })
            await drawPage()
            await scroll(carousel, 300)

            expect(onTurn).toHaveBeenCalledOnce()

            stop()
            // Its owner has not taken the turn
            vi.advanceTimersByTime(1000)

            expect(carousel.scrollLeft).toBe(300)

            press(carousel, 'ArrowRight')
            await scroll(carousel, 600)
            carousel.insertAdjacentHTML('beforeend', PAGE)
            await drawPage()
            carousel.style.inlineSize = '200px'
            await drawPage()

            expect(onTurn).toHaveBeenCalledOnce()
            expect(carousel.scrollLeft).toBe(400)
          })
        })
      })
    })
  })
})
