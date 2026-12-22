import {
  afterEach,
  describe,
  expect,
  it
} from 'vitest'
import {
  append,
  get
} from './page.mock.ts'
import { isKeyTaken } from './focus.ts'

describe('common', () => {
  describe('focus', () => {
    afterEach(() => {
      document.body.replaceChildren()
    })

    describe('isKeyTaken', () => {
      // Whether a key pressed on an element is for something else than the area
      function isTakenAt(target: Element, options: KeyboardEventInit = {}, onKeyDown?: (event: Event) => void) {
        const event = new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true,
          cancelable: true,
          ...options
        })

        if (onKeyDown) {
          target.addEventListener('keydown', onKeyDown, {
            once: true
          })
        }

        target.dispatchEvent(event)

        return Boolean(isKeyTaken(get('area'), event))
      }

      it('should take for the area a key pressed in it, and not one pressed elsewhere on the page', () => {
        append('<div id="area" tabindex="0"><button id="photo"></button></div><button id="other"></button>')

        expect(isTakenAt(get('area'))).toBe(false)
        expect(isTakenAt(get('photo'))).toBe(false)
        expect(isTakenAt(get('other'))).toBe(true)
        expect(isTakenAt(document.body)).toBe(true)
      })

      it('should take for it any key of the dialog it is in', () => {
        append(`
          <dialog id="dialog"><button id="close"></button><div id="area"></div></dialog>
          <button id="other"></button>
        `)

        expect(isTakenAt(get('close'))).toBe(false)
        expect(isTakenAt(get('dialog'))).toBe(false)
        expect(isTakenAt(get('other'))).toBe(true)
      })

      it('should leave a key to what has focus and takes it', () => {
        append(`
          <div id="area">
            <input>
            <input type="range">
            <input type="radio">
            <textarea></textarea>
            <select></select>
            <p contenteditable></p>
            <audio controls></audio>
            <video controls></video>
          </div>
        `)

        expect(Array.from(get('area').children).filter(element => !isTakenAt(element))).toEqual([])
      })

      it('should leave a key that has been heard already', () => {
        append('<div id="area"></div>')

        expect(isTakenAt(get('area'), {}, event => event.preventDefault())).toBe(true)
      })

      it('should leave a shortcut, but take a plus for which many a keyboard needs Shift', () => {
        append('<div id="area"></div>')

        const modifiers = ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']

        expect(modifiers.filter(modifier => !isTakenAt(get('area'), {
          [modifier]: true
        }))).toEqual([])
        expect(isTakenAt(get('area'), {
          key: '+',
          shiftKey: true
        })).toBe(false)
      })
    })
  })
})
