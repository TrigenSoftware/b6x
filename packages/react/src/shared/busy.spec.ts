import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  isBusy,
  onBusy,
  onBusyKey
} from './busy.ts'

function createKeyDown(key: string) {
  return new KeyboardEvent('keydown', {
    key,
    cancelable: true
  })
}

function isArrow({ key }: KeyboardEvent) {
  return key.startsWith('Arrow')
}

describe('react', () => {
  describe('shared', () => {
    describe('busy', () => {
      describe('isBusy', () => {
        it('should tell a busy control', () => {
          expect(isBusy(true, false)).toBe(true)
          expect(isBusy(true, undefined)).toBe(true)
        })

        it('should give nothing for one that is not', () => {
          expect(isBusy(false, false)).toBeUndefined()
          expect(isBusy(undefined, undefined)).toBeUndefined()
        })

        it('should give nothing for a disabled one', () => {
          expect(isBusy(true, true)).toBeUndefined()
        })
      })

      describe('onBusy', () => {
        it('should refuse the event while busy', () => {
          const handler = vi.fn()
          const event = new Event('click', {
            cancelable: true
          })

          onBusy(true, handler)?.(event)

          expect(event.defaultPrevented).toBe(true)
          expect(handler).not.toHaveBeenCalled()
        })

        it('should give the handler when not busy', () => {
          const handler = vi.fn()

          expect(onBusy(false, handler)).toBe(handler)
          expect(onBusy(undefined, undefined)).toBeUndefined()
        })
      })

      describe('onBusyKey', () => {
        it('should refuse the keys it is told to while busy', () => {
          const handler = vi.fn()
          const event = createKeyDown('ArrowDown')

          onBusyKey(true, isArrow, handler)?.(event)

          expect(event.defaultPrevented).toBe(true)
          expect(handler).not.toHaveBeenCalled()
        })

        it('should let the others through while busy', () => {
          const handler = vi.fn()
          const event = createKeyDown('Tab')

          onBusyKey(true, isArrow, handler)?.(event)

          expect(event.defaultPrevented).toBe(false)
          expect(handler).toHaveBeenCalledExactlyOnceWith(event)
        })

        it('should give the handler when not busy', () => {
          const handler = vi.fn()

          expect(onBusyKey(false, isArrow, handler)).toBe(handler)
        })
      })
    })
  })
})
