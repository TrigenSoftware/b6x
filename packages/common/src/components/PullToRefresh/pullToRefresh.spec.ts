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
  get,
  scrollPage
} from '../../page.mock.ts'
import { touch } from '../../touch.mock.ts'
import { watchPullToRefresh } from './pullToRefresh.ts'
import styles from './PullToRefresh.module.css'

describe('common', () => {
  describe('components', () => {
    describe('PullToRefresh', () => {
      describe('pullToRefresh', () => {
        afterEach(() => {
          document.body.replaceChildren()
          scrollTo(0, 0)
        })

        describe('watchPullToRefresh', () => {
          // A long page with the element at its top
          function show() {
            const onRefresh = vi.fn()

            append(`
              <div id="pull" class="${styles.root} custom"></div>
              <p id="text">Basil</p>
              <div style="block-size: 5000px"></div>
            `)

            const stop = watchPullToRefresh(get('pull'), onRefresh)

            onTestFinished(stop)

            return {
              onRefresh,
              stop
            }
          }

          // What the element says of a finger that is so far down
          function getPull() {
            return [
              get('pull').dataset.pulling,
              Number(getComputedStyle(get('pull')).getPropertyValue('--pullToRefreshProgress'))
            ]
          }

          // Whether a finger that goes so far down has the page
          function pull(down: number, target = get('text')) {
            touch(target, 'touchstart', 0, [0])

            return touch(target, 'touchmove', 16, [down]).defaultPrevented
          }

          it('should tell how much of the way to a refresh is done', () => {
            show()

            expect(getPull()).toEqual([undefined, 0])
            expect(pull(70)).toBe(true)
            expect(getPull()).toEqual(['', 0.6])

            touch(get('text'), 'touchmove', 32, [140])

            expect(getPull()).toEqual(['far', 1])

            touch(get('text'), 'touchmove', 48, [70])

            expect(getPull()).toEqual(['', 0.6])

            touch(get('text'), 'touchmove', 64, [-10])

            expect(getPull()).toEqual(['', 0])
          })

          it('should tell ever less of it the further the finger goes on', () => {
            show()
            pull(280)

            expect(getPull()).toEqual(['far', 1.5])

            touch(get('text'), 'touchmove', 32, [1400])

            expect(getPull()).toEqual(['far', 2.5])
          })

          it('should refresh when the finger is let go of far down', () => {
            const { onRefresh } = show()

            pull(140)

            expect(onRefresh).not.toHaveBeenCalled()

            touch(get('text'), 'touchend', 500)

            expect(onRefresh).toHaveBeenCalledExactlyOnceWith()
            expect(getPull()).toEqual([undefined, 0])
          })

          it('should not refresh when it is let go of before that, or after it has gone back', () => {
            const { onRefresh } = show()

            pull(130)
            touch(get('text'), 'touchend', 500)
            pull(300)
            touch(get('text'), 'touchmove', 32, [130])
            touch(get('text'), 'touchend', 500)

            expect(onRefresh).not.toHaveBeenCalled()
            expect(getPull()).toEqual([undefined, 0])
          })

          it('should not refresh when the browser takes the finger', () => {
            const { onRefresh } = show()

            pull(300)
            touch(get('text'), 'touchcancel', 500)

            expect(onRefresh).not.toHaveBeenCalled()
            expect(getPull()).toEqual([undefined, 0])
          })

          it('should keep up with the finger whatever the transition of the application, and go back by it', () => {
            show()
            append('<style>.custom { transition: --pullToRefreshProgress 1s linear }</style>')
            pull(140)

            expect(getPull()).toEqual(['far', 1])

            touch(get('text'), 'touchend', 500)

            const [transition] = get('pull').getAnimations()

            transition.currentTime = 500

            expect(getPull()).toEqual([undefined, 0.5])
          })

          it('should stay where letting go refreshes until the answer, and go back by the transition', () => {
            const { onRefresh } = show()

            onRefresh.mockImplementation(() => {
              get('pull').dataset.refreshing = ''
            })
            append('<style>.custom { transition: --pullToRefreshProgress 1s linear }</style>')
            pull(140)

            expect(getPull()).toEqual(['far', 1])

            touch(get('text'), 'touchend', 500)

            expect(getPull()).toEqual([undefined, 1])

            delete get('pull').dataset.refreshing

            const [transition] = get('pull').getAnimations()

            transition.currentTime = 500

            expect(getPull()).toEqual([undefined, 0.5])
          })

          it('should leave a page that is not at its top', async () => {
            show()
            await scrollPage(50)

            expect(pull(140)).toBe(false)

            await scrollPage(0)

            expect(pull(140)).toBe(true)
          })

          it('should leave a finger that has come to the top with the page', async () => {
            show()
            await scrollPage(50)
            touch(get('text'), 'touchstart', 0, [0])
            await scrollPage(0)

            expect(touch(get('text'), 'touchmove', 500, [140]).defaultPrevented).toBe(false)
          })

          it('should let go when the page is scrolled from under the finger', async () => {
            const { onRefresh } = show()

            pull(140)
            await scrollPage(50)

            expect(getPull()).toEqual([undefined, 0])

            touch(get('text'), 'touchend', 500)

            expect(onRefresh).not.toHaveBeenCalled()
          })

          it('should leave the page while the element is hidden', () => {
            show()
            get('pull').style.display = 'none'

            expect(pull(140)).toBe(false)
          })

          it('should leave the finger to what takes it', () => {
            show()
            append('<input id="level" type="range">')

            expect(pull(140, get('level'))).toBe(false)
          })

          it('should leave the page once stopped, after a scroll too', async () => {
            const { stop } = show()

            // Safari tells of a scroll at the top too, as the page bounces there
            dispatchEvent(new Event('scroll'))
            stop()

            expect(pull(140)).toBe(false)

            await scrollPage(50)
            await scrollPage(0)

            expect(pull(140)).toBe(false)
          })
        })
      })
    })
  })
})
