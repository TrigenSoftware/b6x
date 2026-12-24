import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { COMPOSING } from './events.mock.ts'
import {
  isComposing,
  isPickerKey,
  isShortcut,
  keepFocus,
  refuseEvent
} from './events.ts'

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
  })
})
