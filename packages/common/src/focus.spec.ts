import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  drawPage,
  get
} from './page.mock.ts'
import {
  focusWithoutKeyboard,
  isKeyboardUp,
  isKeyTaken,
  lowerKeyboard,
  watchLostFocus
} from './focus.ts'

describe('common', () => {
  describe('focus', () => {
    afterEach(() => {
      document.body.replaceChildren()
    })

    describe('watchLostFocus', () => {
      const onFocus = vi.fn()
      const onLost = vi.fn()
      let stop: () => void

      beforeEach(() => {
        vi.clearAllMocks()
        append(`
          <a id="home" href="#home">Home</a>
          <div id="area"><button id="undo">Undo</button></div>
        `)
        stop = watchLostFocus(get('area'), onFocus, onLost)
        get('undo').focus()
      })

      afterEach(() => stop())

      it('should hear of focus as it comes', () => {
        expect(onFocus).toHaveBeenCalledExactlyOnceWith(get('undo'))
      })

      it('should hear when what has it goes from the page', async () => {
        get('undo').remove()
        await drawPage()

        expect(onLost).toHaveBeenCalledOnce()
      })

      it('should hear when it goes and the browser does not say so, as Safari and Firefox do not', async () => {
        get('undo').addEventListener('focusout', event => event.stopPropagation())
        get('undo').remove()
        await drawPage()

        expect(onLost).toHaveBeenCalledOnce()
      })

      it('should hear when what has it is disabled', async () => {
        get<HTMLButtonElement>('undo').disabled = true
        await drawPage()

        expect(onLost).toHaveBeenCalledOnce()
      })

      it('should hear when the browser takes it at once, as Chrome does before 143', async () => {
        get<HTMLButtonElement>('undo').disabled = true
        get('undo').blur()
        await drawPage()

        expect(onLost).toHaveBeenCalledOnce()
      })

      it('should hear when what has it is hidden by a style', async () => {
        get('area').style.display = 'none'
        await vi.waitFor(() => expect(onLost).toHaveBeenCalledOnce())
      })

      it('should hear of focus that goes with the area, once it is stopped', async () => {
        stop()
        get('area').remove()
        await drawPage()

        expect(onLost).toHaveBeenCalledOnce()
      })

      it('should stop', () => {
        stop()
        get('home').focus()
        get('undo').focus()

        expect(onFocus).toHaveBeenCalledOnce()
      })

      it('should not hear when a person has left it to nobody before', async () => {
        get('undo').blur()
        await drawPage()
        get('undo').remove()
        await drawPage()

        expect(onLost).not.toHaveBeenCalled()
      })

      it('should not hear when the application has moved it, now or later', async () => {
        get('undo').remove()
        get('home').focus()
        await drawPage()
        get('home').blur()
        get('area').textContent = 'Nothing to undo'
        await drawPage()

        expect(onLost).not.toHaveBeenCalled()
      })

      it('should not hear of anything else in the area that goes', async () => {
        get('area').insertAdjacentHTML('beforeend', '<button id="redo">Redo</button>')
        get('redo').remove()
        await drawPage()

        expect(onLost).not.toHaveBeenCalled()
      })
    })

    describe('focusWithoutKeyboard', () => {
      it('should keep the on-screen keyboard down until a person presses the field', async () => {
        append('<input id="name" inputmode="search">')

        const field = get<HTMLInputElement>('name')

        focusWithoutKeyboard(field)

        expect(document.activeElement).toBe(field)
        expect(field.inputMode).toBe('none')

        field.click()

        expect(field.inputMode).toBe('none')

        await userEvent.click(field)

        expect(field.inputMode).toBe('search')
      })

      it('should let it come up again once focus has left the field', () => {
        append('<input id="name">')

        const field = get<HTMLInputElement>('name')

        focusWithoutKeyboard(field)
        field.blur()

        expect(field.inputMode).toBe('')
      })

      it('should leave a field in focus as it is, asked twice too', () => {
        append('<input id="name"><input id="city">')

        const field = get<HTMLInputElement>('name')
        const other = get<HTMLInputElement>('city')

        other.focus()
        focusWithoutKeyboard(other)

        expect(other.inputMode).toBe('')

        focusWithoutKeyboard(field)
        focusWithoutKeyboard(field)
        field.blur()

        expect(field.inputMode).toBe('')
      })
    })

    describe('lowerKeyboard', () => {
      it('should put the keyboard down until a person presses the field, asked twice too', async () => {
        append('<input id="name" inputmode="search">')

        const field = get<HTMLInputElement>('name')

        field.focus()
        lowerKeyboard(field)
        lowerKeyboard(field)

        expect(field).toHaveFocus()
        expect(field.inputMode).toBe('none')

        await userEvent.click(field)

        expect(field.inputMode).toBe('search')
      })
    })

    describe('isKeyboardUp', () => {
      // As much of the window is seen, zoomed in or not
      function stubSeen(height: number, scale = 1) {
        vi.stubGlobal('visualViewport', {
          height: height / scale,
          scale
        })
      }

      afterEach(() => vi.unstubAllGlobals())

      it('should tell when the keyboard takes a part of the window', () => {
        stubSeen(innerHeight - 300)

        expect(isKeyboardUp()).toBe(true)
      })

      it('should tell so at the end of the page, where an iPhone takes it from `innerHeight` too', () => {
        const height = innerHeight - 300

        vi.stubGlobal('innerHeight', height)
        stubSeen(height)

        expect(isKeyboardUp()).toBe(true)
      })

      it('should tell so in a page zoomed in', () => {
        stubSeen(innerHeight - 300, 1.5)

        expect(isKeyboardUp()).toBe(true)
      })

      it('should not take the zoom for it', () => {
        stubSeen(innerHeight, 1.5)

        expect(isKeyboardUp()).toBe(false)
      })

      it('should not take for it the few pixels that an iPhone leaves out in a page zoomed in', () => {
        stubSeen(innerHeight - 8, 4.8)

        expect(isKeyboardUp()).toBe(false)
      })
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
