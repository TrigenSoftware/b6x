import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { fireEvent } from '@testing-library/dom'
import {
  isRangeKey,
  refuseTouch
} from './rangeInput.ts'

describe('common', () => {
  describe('components', () => {
    describe('RangeInput', () => {
      describe('isRangeKey', () => {
        it('should tell the keys that move the thumb, whatever is held with them', () => {
          for (const key of ['ArrowLeft', 'ArrowUp', 'End', 'Home', 'PageDown']) {
            expect(isRangeKey(new KeyboardEvent('keydown', {
              key
            }))).toBe(true)
            expect(isRangeKey(new KeyboardEvent('keydown', {
              key,
              ctrlKey: true
            }))).toBe(true)
          }
        })

        it('should tell the others from them', () => {
          for (const key of ['Tab', 'Escape', 'Enter', ' ', 'a']) {
            expect(isRangeKey(new KeyboardEvent('keydown', {
              key
            }))).toBe(false)
          }
        })
      })

      describe('refuseTouch', () => {
        it('should refuse a finger until it is stopped', () => {
          const range = document.createElement('input')
          const onTouchStart = vi.fn()

          range.addEventListener('touchstart', onTouchStart)

          const stop = refuseTouch(range)

          expect(fireEvent.touchStart(range)).toBe(false)
          expect(onTouchStart).not.toHaveBeenCalled()

          stop()

          expect(fireEvent.touchStart(range)).toBe(true)
          expect(onTouchStart).toHaveBeenCalledOnce()
        })
      })
    })
  })
})
