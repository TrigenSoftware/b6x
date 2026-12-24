import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest'
import {
  append,
  get,
  scrollPage
} from '../../page.mock.ts'
import { skipTo } from './skipLink.ts'

describe('common', () => {
  describe('components', () => {
    describe('SkipLink', () => {
      describe('skipLink', () => {
        describe('skipTo', () => {
          beforeEach(async () => {
            await scrollPage(0)
            append(`
              <a id="link" href="#main">Skip to content</a>
              <header style="block-size: 100px">Garden</header>
              <main id="main" tabindex="-1" style="block-size: 200vh">Plants</main>
              <footer id="footer">The end</footer>
            `)
            get('link').focus()
          })

          afterEach(() => {
            document.body.replaceChildren()
          })

          function press() {
            return new MouseEvent('click', {
              cancelable: true
            })
          }

          it('should give focus to the place, at the top of the window, and leave the address', () => {
            const event = press()

            skipTo(event, '#main')

            expect(get('main')).toHaveFocus()
            expect(get('main').getBoundingClientRect().top).toBe(0)
            expect(event.defaultPrevented).toBe(true)
          })

          it('should leave a place that takes no focus to the browser', () => {
            const event = press()

            skipTo(event, '#footer')

            expect(event.defaultPrevented).toBe(false)
          })

          it('should leave a press that is prevented', () => {
            const event = press()

            event.preventDefault()
            skipTo(event, '#main')

            expect(get('link')).toHaveFocus()
          })
        })
      })
    })
  })
})
