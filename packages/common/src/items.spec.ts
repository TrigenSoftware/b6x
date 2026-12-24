import {
  describe,
  expect,
  it
} from 'vitest'
import {
  getItemByKey,
  getNextItem,
  getPreviousItem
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
  })
})
