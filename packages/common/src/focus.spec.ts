import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import { stubFinger } from '@b6x/test/focus'
import {
  append,
  drawPage,
  get
} from '@b6x/test/page'
import {
  focusDialog,
  focusWithoutKeyboard,
  isKeyboardUp,
  isKeyTaken,
  lowerKeyboard,
  startFocus,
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

      it('should hear of focus that is there already', async () => {
        stop()
        await drawPage()
        stop = watchLostFocus(get('area'), onFocus, onLost)

        expect(onFocus).toHaveBeenCalledTimes(2)
        expect(onFocus).toHaveBeenLastCalledWith(get('undo'))

        get('undo').remove()
        await drawPage()

        expect(onLost).toHaveBeenCalledOnce()
      })

      it('should let a press give focus in Safari, which gives it only to what has a `tabindex` of its own', async () => {
        get('area').insertAdjacentHTML('beforeend', '<a id="none">None</a> <button id="redo" tabindex="-1">Redo</button>')
        await userEvent.click(get('undo'))

        expect(get('undo')).toHaveAttribute('tabindex', '0')
        expect(get('redo')).toHaveAttribute('tabindex', '-1')
        expect(get('none')).not.toHaveAttribute('tabindex')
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

    describe('focusDialog', () => {
      // The contents of a component come once it is open
      function show(contents: string) {
        append('<dialog id="dialog"></dialog>')
        get<HTMLDialogElement>('dialog').showModal()
        get('dialog').innerHTML = contents
      }

      afterEach(() => vi.unstubAllGlobals())

      it('should focus the first control that takes it', () => {
        show(`
          <h2 tabindex="-1"></h2>
          <button disabled></button>
          <button hidden></button>
          <button id="first"></button>
          <button></button>
        `)

        focusDialog(get('dialog'))

        expect(get('first')).toHaveFocus()
      })

      it('should leave focus where the contents took it', () => {
        show('<button></button><button id="second"></button>')
        get('second').focus()

        focusDialog(get('dialog'))

        expect(get('second')).toHaveFocus()
      })

      it('should focus the checked radio of a group', () => {
        show(`
          <input type="radio" name="kind">
          <input id="checked" type="radio" name="kind" checked>
        `)

        focusDialog(get('dialog'))

        expect(get('checked')).toHaveFocus()
      })

      it('should focus the first radio of a group when none is checked', () => {
        show(`
          <input id="first" type="radio" name="kind">
          <input type="radio" name="kind">
        `)

        focusDialog(get('dialog'))

        expect(get('first')).toHaveFocus()
      })

      it('should pass over the header', () => {
        show(`
          <div data-part="header">
            <h2></h2>
            <button></button>
          </div>
          <button id="first"></button>
        `)

        focusDialog(get('dialog'))

        expect(get('first')).toHaveFocus()
      })

      it('should focus a control of the header when there is none below', () => {
        show(`
          <div data-part="header">
            <button id="close"></button>
          </div>
          <p></p>
        `)

        focusDialog(get('dialog'))

        expect(get('close')).toHaveFocus()
      })

      it('should not wait for a busy header', () => {
        show(`
          <div data-part="header" aria-busy="true">
            <p aria-busy="true"></p>
          </div>
          <button id="first"></button>
        `)

        focusDialog(get('dialog'))

        expect(get('first')).toHaveFocus()
      })

      it('should wait for a busy part, and not take a control of the header', async () => {
        show(`
          <div data-part="header">
            <button></button>
          </div>
          <p id="part" aria-busy="true"></p>
        `)

        focusDialog(get('dialog'))

        expect(get('dialog')).toHaveFocus()

        get('part').outerHTML = '<input id="first">'
        await Promise.resolve()

        expect(get('first')).toHaveFocus()
      })

      it('should know its own header from the one it stands in', () => {
        append(`
          <dialog id="outer">
            <div data-part="header">
              <dialog id="dialog"></dialog>
            </div>
          </dialog>
        `)
        get<HTMLDialogElement>('outer').showModal()
        get<HTMLDialogElement>('dialog').showModal()
        get('dialog').innerHTML = `
          <div data-part="header">
            <button></button>
          </div>
          <button id="first"></button>
        `

        focusDialog(get('dialog'))

        expect(get('first')).toHaveFocus()
      })

      describe('under a finger', () => {
        const ROOMS = `
          <input type="radio" name="room">
          <input id="checked" type="radio" name="room" checked>
        `
        const LONG_LIST = `<div style="block-size: 200vh"></div>${ROOMS}`

        beforeEach(() => stubFinger())

        it('should leave focus on the dialog', () => {
          show(`<input>${ROOMS}`)

          focusDialog(get('dialog'))

          expect(get('dialog')).toHaveFocus()
        })

        it('should focus the checked radio of a group', () => {
          show(ROOMS)

          focusDialog(get('dialog'))

          expect(get('checked')).toHaveFocus()
        })

        it('should draw no ring round it', () => {
          show(ROOMS)

          focusDialog(get('dialog'))

          expect(get('checked').matches(':focus-visible')).toBe(false)
        })

        it('should bring it into view in a long list', () => {
          show(LONG_LIST)

          focusDialog(get('dialog'))

          expect(get('dialog').scrollTop).toBeGreaterThan(0)
        })

        it('should scroll nothing to it when asked so', () => {
          show(LONG_LIST)

          focusDialog(get('dialog'), {
            preventScroll: true
          })

          expect(get('checked')).toHaveFocus()
          expect(get('dialog').scrollTop).toBe(0)
        })

        it('should leave focus on the dialog when no radio is checked', () => {
          show('<input type="radio" name="room">')

          focusDialog(get('dialog'))

          expect(get('dialog')).toHaveFocus()
        })

        it('should pass over what takes no focus', () => {
          show(`<h2 tabindex="-1"></h2><button disabled></button><button hidden></button>${ROOMS}`)

          focusDialog(get('dialog'))

          expect(get('checked')).toHaveFocus()
        })

        it('should wait for a list that is on its way', async () => {
          show('<p id="part" aria-busy="true"></p>')

          focusDialog(get('dialog'))
          get('part').outerHTML = ROOMS
          await Promise.resolve()

          expect(get('checked')).toHaveFocus()
        })
      })

      it('should wait for what takes the place of a busy part', async () => {
        show('<p id="part" aria-busy="true"></p><input>')

        focusDialog(get('dialog'))

        expect(get('dialog')).toHaveFocus()

        get('part').outerHTML = '<p id="part" aria-busy="true"></p>'
        await Promise.resolve()

        expect(get('dialog')).toHaveFocus()

        get('part').outerHTML = '<input id="first">'
        await Promise.resolve()

        expect(get('first')).toHaveFocus()
      })

      it('should wait for a part to be busy no more', async () => {
        show('<div id="part" aria-busy="true"><input id="first"></div>')

        focusDialog(get('dialog'))

        expect(get('dialog')).toHaveFocus()

        get('part').ariaBusy = 'false'
        await Promise.resolve()

        expect(get('first')).toHaveFocus()
      })

      it('should not wait for one in a hidden step', () => {
        show('<div hidden><p aria-busy="true"></p></div><input id="first">')

        focusDialog(get('dialog'))

        expect(get('first')).toHaveFocus()
      })

      it('should wait for one that is not shown yet, held back so that a quick load shows no shape', () => {
        show('<p style="visibility: hidden" aria-busy="true"></p><input>')

        focusDialog(get('dialog'))

        expect(get('dialog')).toHaveFocus()
      })

      it('should wait for one that Safari takes for hidden, as it has not laid the page out yet', () => {
        show('<p id="part" aria-busy="true"></p><input>')

        const getClientRects = vi.spyOn(get('part'), 'getClientRects')

        // As it does while a stylesheet is on its way
        vi.spyOn(get('part'), 'checkVisibility').mockImplementation(() => getClientRects.mock.calls.length > 0)

        focusDialog(get('dialog'))

        expect(get('dialog')).toHaveFocus()
      })

      it('should leave focus where it has moved while it waited', async () => {
        show('<p id="part" aria-busy="true"></p><input id="second">')

        focusDialog(get('dialog'))
        get('second').focus()
        get('part').outerHTML = '<input>'
        await Promise.resolve()

        expect(get('second')).toHaveFocus()
      })
    })

    describe('startFocus', () => {
      // The next step of a dialog, its button pressed
      function show(step: string) {
        append(`
          <dialog id="dialog">
            <div id="step"></div>
            <button id="next"></button>
          </dialog>
        `)

        const dialog = get<HTMLDialogElement>('dialog')

        dialog.showModal()
        get('next').focus()
        get('step').innerHTML = step

        return dialog
      }

      afterEach(() => vi.unstubAllGlobals())

      it('should take focus to the first control of what has come', () => {
        startFocus(show('<input id="first"><input>'))

        expect(get('first')).toHaveFocus()
      })

      it('should take it to the dialog under a finger', () => {
        stubFinger()

        const dialog = show('<input>')

        startFocus(dialog)

        expect(dialog).toHaveFocus()
      })

      it('should scroll nothing when asked so, after a wait too', async () => {
        const dialog = show('<div style="block-size: 200vh"></div><p id="part" aria-busy="true"></p>')

        // Not in sight itself
        dialog.style.cssText = 'position: absolute; inset-block-start: 200vh'
        startFocus(dialog, {
          preventScroll: true
        })
        get('part').outerHTML = '<input id="first">'
        await Promise.resolve()

        expect(get('first')).toHaveFocus()
        expect(dialog.scrollTop).toBe(0)
        expect(scrollY).toBe(0)
      })

      it('should take it to the first control of a popover', () => {
        append('<div id="popover" popover="manual" tabindex="-1"><input id="first"></div>')

        const popover = get('popover')

        popover.showPopover()
        startFocus(popover)

        expect(get('first')).toHaveFocus()
      })

      it('should leave focus alone when the dialog is not open', () => {
        const dialog = show('<input>')

        append('<button id="opener"></button>')
        dialog.close()
        get('opener').focus()
        startFocus(dialog)

        expect(get('opener')).toHaveFocus()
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
