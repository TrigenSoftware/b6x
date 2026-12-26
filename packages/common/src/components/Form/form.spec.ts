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
  holdResult,
  showRefusal,
  watchResult
} from './form.ts'

// The on-screen keyboard has moved what is seen down by 100 pixels, to show the field. In Chrome `pageTop` is then
// that far past the scroll of the page, and on an iPhone it is the scroll
function raiseKeyboard(pageTop: number, height: number) {
  vi.stubGlobal('visualViewport', {
    offsetTop: 100,
    pageTop,
    height
  })
}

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
            raiseKeyboard(scrollY, 50)
            await say('Wrong password')

            expect(field.inputMode).toBe('none')
            expect(field).toHaveFocus()
          })

          it('should leave the keyboard up where the result is in view above it', async () => {
            append('<input id="field">')

            const field = get<HTMLInputElement>('field')

            field.focus()
            raiseKeyboard(scrollY + 100, 50)
            await say('Wrong password')

            expect(field.inputMode).toBe('')

            // An iPhone tells where that is a moment after the scroll
            await say('')
            raiseKeyboard(scrollY - 100, 150)
            await say('Wrong password')

            expect(field.inputMode).toBe('')
          })

          it('should stop', async () => {
            stop()
            await say('Saved')

            expect(get('scroller').scrollTop).toBe(0)
          })
        })

        describe('holdResult', () => {
          it('should keep the result back until there have been no words for long enough to say the same', () => {
            const onChange = vi.fn()

            vi.useFakeTimers()
            holdResult(onChange)

            expect(onChange).toHaveBeenCalledExactlyOnceWith(true)

            // Safari has the same words said again only after this long without them
            vi.advanceTimersByTime(100)

            expect(onChange).toHaveBeenCalledOnce()

            vi.advanceTimersByTime(100)

            expect(onChange).toHaveBeenLastCalledWith(false)

            vi.useRealTimers()
          })
        })

        describe('showRefusal', () => {
          let stop: (() => void) | undefined

          beforeEach(() => {
            vi.useFakeTimers()
            append(`
              <input id="field">
              <div id="scroller" style="block-size: 100px; overflow: auto">
                <div style="block-size: 500px"></div>
                <div id="refusal">Up to 5 MB</div>
              </div>
            `)
          })

          afterEach(() => {
            stop?.()
            vi.useRealTimers()
            vi.unstubAllGlobals()
            document.body.replaceChildren()
          })

          it('should bring the refusal into view', () => {
            stop = showRefusal(get('refusal'), () => { /* Not under test */ })

            const scroller = get('scroller')

            expect(scroller.scrollTop).toBe(scroller.scrollHeight - scroller.clientHeight)
          })

          it('should put the on-screen keyboard down where it covers the refusal, and leave focus in the field', () => {
            const field = get<HTMLInputElement>('field')

            field.focus()
            raiseKeyboard(scrollY, 50)
            stop = showRefusal(get('refusal'), () => { /* Not under test */ })

            expect(field.inputMode).toBe('none')
            expect(field).toHaveFocus()
          })

          it('should have it said once there have been no words for long enough to say the same', () => {
            const onSay = vi.fn()

            stop = showRefusal(get('refusal'), onSay)
            // Safari has the same words said again only after this long without them
            vi.advanceTimersByTime(100)

            expect(onSay).not.toHaveBeenCalled()

            vi.advanceTimersByTime(100)

            expect(onSay).toHaveBeenCalledOnce()
          })

          it('should have nothing said once it is stopped', () => {
            const onSay = vi.fn()

            showRefusal(get('refusal'), onSay)()
            vi.runAllTimers()

            expect(onSay).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
