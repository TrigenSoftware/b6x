import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  append,
  get
} from '../../page.mock.ts'
import {
  getDescribedBy,
  getHintId,
  getMessageId,
  watchResult
} from './form.ts'

describe('common', () => {
  describe('components', () => {
    describe('Form', () => {
      describe('form', () => {
        describe('getDescribedBy', () => {
          it('should name the hint, the message and what else describes the control, in this order', () => {
            expect(getDescribedBy('email', 'letters', 'rules')).toBe(`${getHintId('email')} ${getMessageId('email')} letters rules`)
          })

          it('should name only what else describes the control outside of a field', () => {
            expect(getDescribedBy(undefined, undefined, 'rules')).toBe('rules')
          })

          it('should leave the attribute out when there is nothing to name', () => {
            expect(getDescribedBy(undefined, undefined)).toBeUndefined()
          })
        })

        describe('watchResult', () => {
          let stop: () => void

          // The observer tells of a change a microtask later
          async function say(words: string) {
            get('result').textContent = words
            await Promise.resolve()
          }

          beforeEach(() => {
            append(`
              <div id="scroller" style="block-size: 100px; overflow: auto">
                <div style="block-size: 500px"></div>
                <div id="result"></div>
              </div>
            `)
            stop = watchResult(get('result'))
          })

          afterEach(() => {
            stop()
            vi.unstubAllGlobals()
            document.body.replaceChildren()
          })

          it('should bring the result into view as it comes', async () => {
            await say('Saved')

            const scroller = get('scroller')

            expect(scroller.scrollTop).toBe(scroller.scrollHeight - scroller.clientHeight)
          })

          it('should do so for words that come into a text that is there already', async () => {
            const text = new Text()

            get('result').append(text)
            text.data = 'Saved'
            await Promise.resolve()

            expect(get('scroller').scrollTop).toBeGreaterThan(400)
          })

          it('should do so each time it comes, and not as its words change', async () => {
            await say('Wrong password')
            get('scroller').scrollTop = 0
            await say('Too many attempts')

            expect(get('scroller').scrollTop).toBe(0)

            await say('')
            await say('Wrong password')

            expect(get('scroller').scrollTop).toBeGreaterThan(400)
          })

          it('should leave one where it is that is there already, or in view', async () => {
            stop()
            get('result').textContent = 'Saved'
            stop = watchResult(get('result'))
            await say('Saved a minute ago')

            expect(get('scroller').scrollTop).toBe(0)

            await say('')
            get('scroller').prepend(get('result'))
            await say('Saved')

            expect(get('scroller').scrollTop).toBe(0)
          })

          it('should put the on-screen keyboard down where it covers the result, and leave focus in the field', async () => {
            append('<input id="field">')

            const field = get<HTMLInputElement>('field')

            field.focus()
            await say('Wrong password')

            expect(field.inputMode).toBe('')

            await say('')
            vi.stubGlobal('visualViewport', {
              offsetTop: 0,
              height: 50
            })
            await say('Wrong password')

            expect(field.inputMode).toBe('none')
            expect(field).toHaveFocus()
          })

          it('should stop', async () => {
            stop()
            await say('Saved')

            expect(get('scroller').scrollTop).toBe(0)
          })
        })
      })
    })
  })
})
