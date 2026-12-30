import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  get
} from './page.mock.ts'
import {
  focusByKey,
  focusFirst,
  getNextItem,
  getPreviousItem,
  pressItemKey
} from './items.ts'

const ITEMS = [
  'basil',
  'dill',
  'mint'
]

describe('common', () => {
  describe('items', () => {
    afterEach(() => {
      document.body.replaceChildren()
    })

    describe('getNextItem', () => {
      it('should go to the one after it, and from the last to the first', () => {
        expect(getNextItem(ITEMS, 'basil')).toBe('dill')
        expect(getNextItem(ITEMS, 'mint')).toBe('basil')
      })

      it('should go to the first from none of them', () => {
        expect(getNextItem(ITEMS, null)).toBe('basil')
        expect(getNextItem([], null)).toBe(undefined)
      })
    })

    describe('getPreviousItem', () => {
      it('should go to the one before it, and from the first to the last', () => {
        expect(getPreviousItem(ITEMS, 'dill')).toBe('basil')
        expect(getPreviousItem(ITEMS, 'basil')).toBe('mint')
      })

      it('should go to the last from none of them', () => {
        expect(getPreviousItem(ITEMS, null)).toBe('mint')
        expect(getPreviousItem([], null)).toBe(undefined)
      })
    })

    describe('focusFirst', () => {
      it('should pass over what takes no focus', () => {
        append(`
          <button id="basil" disabled></button>
          <button id="dill" hidden></button>
          <div style="display: none"><button id="mint"></button></div>
          <button id="sage"></button>
          <button id="thyme"></button>
        `)

        expect(focusFirst(['basil', 'dill', 'mint', 'sage', 'thyme'].map(get))).toBe(get('sage'))
        expect(get('sage')).toHaveFocus()
      })

      it('should tell when none takes it', () => {
        append('<button id="basil" disabled></button>')

        expect(focusFirst([get('basil')])).toBe(undefined)
        expect(focusFirst([])).toBe(undefined)
      })
    })

    describe('focusByKey', () => {
      const press = (item: string, key: string) => focusByKey(
        ITEMS.map(get),
        get(item),
        key,
        ['ArrowUp', 'ArrowDown']
      )?.id

      beforeEach(() => {
        append('<div id="list"><button id="basil"></button><button id="dill"></button><button id="mint"></button></div>')
      })

      it('should go by the arrows it is told, and round', () => {
        expect(press('dill', 'ArrowUp')).toBe('basil')
        expect(press('dill', 'ArrowDown')).toBe('mint')
        expect(press('mint', 'ArrowDown')).toBe('basil')
        expect(press('basil', 'ArrowUp')).toBe('mint')
        expect(get('mint')).toHaveFocus()
      })

      it('should go to the first and the last', () => {
        expect(press('dill', 'Home')).toBe('basil')
        expect(press('dill', 'End')).toBe('mint')
      })

      it('should go to the first or the last from none of them', () => {
        expect(press('list', 'ArrowDown')).toBe('basil')
        expect(press('list', 'ArrowUp')).toBe('mint')
      })

      it('should go nowhere by another key', () => {
        expect(press('dill', 'ArrowLeft')).toBe(undefined)
        expect(press('dill', 'Enter')).toBe(undefined)
        expect(document.body).toHaveFocus()
      })

      it('should pass over one that takes no focus, by any of them', () => {
        get('basil').hidden = true

        expect(press('mint', 'ArrowDown')).toBe('dill')
        expect(press('dill', 'ArrowUp')).toBe('mint')
        expect(press('mint', 'Home')).toBe('dill')

        get('basil').hidden = false
        get('mint').hidden = true

        expect(press('basil', 'End')).toBe('dill')
      })
    })

    describe('pressItemKey', () => {
      it('should draw the ring of the item after a press by a mouse too', async () => {
        append('<div id="list"><button id="basil">Basil</button><button id="dill">Dill</button></div>')
        get('list').addEventListener('keydown', event => pressItemKey(event, get('list'), [get('basil'), get('dill')]))
        await userEvent.click(get('basil'))
        // By a script: after a key of a person Chrome draws it by itself, and Safari before 27 does not
        get('basil').dispatchEvent(new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true
        }))

        expect(get('dill').matches(':focus-visible')).toBe(true)
      })
    })
  })
})
