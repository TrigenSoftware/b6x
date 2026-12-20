import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  isSelectKey,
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

    describe('isSelectKey', () => {
      function isSelectKeyPress(key: string, modifiers?: KeyboardEventInit) {
        return isSelectKey(new KeyboardEvent('keydown', {
          key,
          ...modifiers
        }))
      }

      it('should tell a key that changes a select or opens its list', () => {
        const keys = [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Home',
          'End',
          'PageUp',
          'PageDown',
          'Enter',
          'F4',
          ' '
        ]

        expect(keys.filter(key => !isSelectKeyPress(key))).toEqual([])
      })

      it('should tell it whatever is held with it', () => {
        expect(isSelectKeyPress('ArrowDown', {
          altKey: true
        })).toBe(true)
        expect(isSelectKeyPress('Home', {
          ctrlKey: true
        })).toBe(true)
      })

      it('should tell a character', () => {
        expect(isSelectKeyPress('a')).toBe(true)
        expect(isSelectKeyPress('Я', {
          shiftKey: true
        })).toBe(true)
      })

      it('should leave a shortcut alone', () => {
        expect(isSelectKeyPress('c', {
          ctrlKey: true
        })).toBe(false)
        expect(isSelectKeyPress('r', {
          metaKey: true
        })).toBe(false)
        expect(isSelectKeyPress('f', {
          altKey: true
        })).toBe(false)
      })

      it('should leave alone a key that does nothing to a select', () => {
        const keys = [
          'Tab',
          'Escape',
          'Shift',
          'Backspace',
          'F5'
        ]

        expect(keys.filter(key => isSelectKeyPress(key))).toEqual([])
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
