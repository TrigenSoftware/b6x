import {
  afterEach,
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
  getItemByKey,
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

    describe('getItemByKey', () => {
      const arrows = ['ArrowUp', 'ArrowDown']

      it('should go by the arrows it is told', () => {
        expect(getItemByKey(ITEMS, 'dill', 'ArrowUp', arrows)).toBe('basil')
        expect(getItemByKey(ITEMS, 'dill', 'ArrowDown', arrows)).toBe('mint')
        expect(getItemByKey(ITEMS, 'dill', 'ArrowLeft', arrows)).toBe(undefined)
      })

      it('should go to the first and the last', () => {
        expect(getItemByKey(ITEMS, 'dill', 'Home', arrows)).toBe('basil')
        expect(getItemByKey(ITEMS, 'dill', 'End', arrows)).toBe('mint')
      })

      it('should go nowhere by another key', () => {
        expect(getItemByKey(ITEMS, 'dill', 'Enter', arrows)).toBe(undefined)
      })
    })

    describe('pressItemKey', () => {
      afterEach(() => {
        document.body.replaceChildren()
      })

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
