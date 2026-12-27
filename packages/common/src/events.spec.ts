import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import { COMPOSING } from './events.mock.ts'
import {
  guardSecondPress,
  isComposing,
  isPickerKey,
  isShortcut,
  keepFocus,
  keepFocusAround,
  refuseEvent
} from './events.ts'
import {
  append,
  get
} from './page.mock.ts'

describe('common', () => {
  describe('events', () => {
    describe('refuseEvent', () => {
      it('should cancel the default action', () => {
        const event = new Event('click', {
          cancelable: true
        })

        refuseEvent(event)

        expect(event.defaultPrevented).toBe(true)
      })

      it('should keep the event from the bubbling handlers when captured', () => {
        const parent = document.createElement('div')
        const target = parent.appendChild(document.createElement('button'))
        const onTargetClick = vi.fn()
        const onParentClick = vi.fn()

        target.addEventListener('click', refuseEvent, true)
        target.addEventListener('click', onTargetClick)
        parent.addEventListener('click', onParentClick)
        target.click()

        expect(onTargetClick).not.toHaveBeenCalled()
        expect(onParentClick).not.toHaveBeenCalled()
      })
    })

    describe('isShortcut', () => {
      it('should tell a key with Alt, Ctrl or Meta from one without them', () => {
        for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
          expect(isShortcut(new KeyboardEvent('keydown', {
            key: 'ArrowLeft',
            [modifier]: true
          }))).toBe(true)
        }

        expect(isShortcut(new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          shiftKey: true
        }))).toBe(false)
      })
    })

    describe('isPickerKey', () => {
      function isPickerKeyPress(key: string, modifiers?: KeyboardEventInit) {
        return isPickerKey(new KeyboardEvent('keydown', {
          key,
          ...modifiers
        }))
      }

      it('should tell a key that changes a select or a date, or opens its picker', () => {
        const keys = [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Home',
          'End',
          'PageUp',
          'PageDown',
          'Backspace',
          'Delete',
          'Enter',
          'F4',
          ' '
        ]

        expect(keys.filter(key => !isPickerKeyPress(key))).toEqual([])
      })

      it('should tell it whatever is held with it', () => {
        expect(isPickerKeyPress('ArrowDown', {
          altKey: true
        })).toBe(true)
        expect(isPickerKeyPress('Home', {
          ctrlKey: true
        })).toBe(true)
        expect(isPickerKeyPress('Backspace', {
          ctrlKey: true
        })).toBe(true)
      })

      it('should tell a character', () => {
        expect(isPickerKeyPress('1')).toBe(true)
        expect(isPickerKeyPress('Я', {
          shiftKey: true
        })).toBe(true)
      })

      it('should leave a shortcut alone', () => {
        expect(isPickerKeyPress('c', {
          ctrlKey: true
        })).toBe(false)
        expect(isPickerKeyPress('r', {
          metaKey: true
        })).toBe(false)
        expect(isPickerKeyPress('f', {
          altKey: true
        })).toBe(false)
      })

      it('should leave alone a key that does nothing to either', () => {
        const keys = [
          'Tab',
          'Escape',
          'Shift',
          'F5'
        ]

        expect(keys.filter(key => isPickerKeyPress(key))).toEqual([])
      })
    })

    describe('isComposing', () => {
      it('should tell a key that is for the input method from one for the page', () => {
        const key = 'Enter'

        expect(isComposing(new KeyboardEvent('keydown', {
          key,
          ...COMPOSING
        }))).toBe(true)
        expect(isComposing(new KeyboardEvent('keydown', {
          key
        }))).toBe(false)
      })
    })

    describe('keepFocus', () => {
      const press = (html: string, selector: string) => {
        const slot = document.createElement('span')
        const event = new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true
        })

        slot.innerHTML = html
        slot.addEventListener('mousedown', keepFocus)
        slot.querySelector(selector)!.dispatchEvent(event)

        return event
      }

      it('should keep a press on a button from giving it focus', () => {
        expect(press('<button>x</button>', 'button').defaultPrevented).toBe(true)
      })

      it('should keep a press on what is in a button from giving it focus', () => {
        expect(press('<button><svg></svg></button>', 'svg').defaultPrevented).toBe(true)
      })

      it('should leave a press on anything else alone', () => {
        expect(press('<select></select>', 'select').defaultPrevented).toBe(false)
      })
    })

    describe('keepFocusAround', () => {
      const group = document.createElement('label')
      const field = group.appendChild(document.createElement('input'))
      const press = (target: Element) => {
        const event = new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true
        })

        target.dispatchEvent(event)

        return event
      }

      group.addEventListener('mousedown', keepFocusAround)

      it('should keep a press on the element itself from moving focus', () => {
        expect(press(group).defaultPrevented).toBe(true)
      })

      it('should leave a press on what is in it alone', () => {
        expect(press(field).defaultPrevented).toBe(false)
      })
    })

    describe('guardSecondPress', () => {
      const onPress = vi.fn()
      let stop: () => void

      /** The place of two buttons that lie one over the other, and hear what is pressed */
      function drawPile() {
        append(`
          <style>
            button {
              position: fixed;
              inset: 0 auto auto 0;
              inline-size: 40px;
              block-size: 40px;
            }
          </style>
          <button id="under">Delete</button>
          <button id="over">Close</button>
        `)
        get('over').addEventListener('click', ({ currentTarget }) => (currentTarget as Element).remove())

        for (const type of ['mousedown', 'click', 'dblclick']) {
          get('under').addEventListener(type, onPress)
        }
      }

      function rest(time: number) {
        return new Promise(resolve => setTimeout(resolve, time))
      }

      beforeEach(() => {
        onPress.mockReset()
        stop = guardSecondPress()
      })

      afterEach(() => {
        stop()
        document.body.replaceChildren()
      })

      it('should refuse the second press of a double one on what has come under the pointer', async () => {
        drawPile()
        await userEvent.dblClick(get('over'))

        expect(onPress).not.toHaveBeenCalled()
        expect(document.activeElement).toBe(document.body)
      })

      it('should refuse each one of the presses that follow at once', async () => {
        drawPile()
        await userEvent.tripleClick(get('over'))

        expect(onPress).not.toHaveBeenCalled()
      })

      it('should let the next press through once a moment has passed', async () => {
        drawPile()
        await userEvent.dblClick(get('over'))
        await rest(520)
        await userEvent.click(get('under'))

        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should let a press through elsewhere, however soon', async () => {
        drawPile()
        get('under').style.insetInlineStart = '40px'
        await userEvent.click(get('over'))
        await userEvent.click(get('under'))

        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should let quick presses of two buttons side by side through', async () => {
        drawPile()
        get('under').style.insetInlineStart = '40px'
        get('over').addEventListener('click', event => event.stopImmediatePropagation(), true)
        await userEvent.click(get('over'), {
          position: {
            x: 36,
            y: 20
          }
        })
        await userEvent.click(get('under'), {
          position: {
            x: 4,
            y: 20
          }
        })

        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should let both presses of one control through', async () => {
        const onChange = vi.fn()

        append(`
          <label for="box">Watered</label>
          <input id="box" type="checkbox">
        `)
        get('box').addEventListener('change', onChange)
        await userEvent.dblClick(document.querySelector('label')!)

        expect(onChange).toHaveBeenCalledTimes(2)
        expect(get('box')).not.toBeChecked()
      })

      it('should tell a button by itself, not by what its press changes in it', async () => {
        append('<button id="play"><svg width="20" height="20"></svg></button>')
        get('play').addEventListener('click', ({ currentTarget }) => {
          onPress();
          (currentTarget as Element).innerHTML = '<svg width="20" height="20"></svg>'
        })
        await userEvent.dblClick(get('play'))

        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should let a press of the keyboard through, even right after one it has refused', async () => {
        drawPile()
        await userEvent.dblClick(get('over'))
        get('under').focus()
        await userEvent.keyboard('{Enter}')

        expect(onPress).toHaveBeenCalledOnce()
      })

      it('should let the presses of a script through, which have no place of their own', () => {
        drawPile()

        for (const id of ['over', 'under']) {
          for (const type of ['mousedown', 'click']) {
            get(id).dispatchEvent(new MouseEvent(type, {
              bubbles: true,
              cancelable: true,
              detail: 1
            }))
          }
        }

        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should stop', async () => {
        drawPile()
        stop()
        await userEvent.dblClick(get('over'))

        expect(onPress).toHaveBeenCalledTimes(3)
      })
    })
  })
})
