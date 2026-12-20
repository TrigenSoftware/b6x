import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { signal } from 'nanoviews/store'
import {
  isBusy,
  onBusy,
  onBusyKey
} from './busy.ts'

function createClick() {
  return new Event('click', {
    cancelable: true
  })
}

function createKeyDown(key: string) {
  return new KeyboardEvent('keydown', {
    key,
    cancelable: true
  })
}

function isArrow({ key }: KeyboardEvent) {
  return key.startsWith('Arrow')
}

describe('nanoviews', () => {
  describe('shared', () => {
    describe('busy', () => {
      describe('isBusy', () => {
        it('should tell a busy control', () => {
          expect(isBusy(true, false)()).toBe(true)
          expect(isBusy(true, undefined)()).toBe(true)
        })

        it('should give nothing for one that is not', () => {
          expect(isBusy(false, false)()).toBeUndefined()
          expect(isBusy(undefined, undefined)()).toBeUndefined()
        })

        it('should give nothing for a disabled one', () => {
          expect(isBusy(true, true)()).toBeUndefined()
        })

        it('should follow the signals', () => {
          const $busy = signal(true)
          const $disabled = signal(false)
          const $isBusy = isBusy($busy, $disabled)

          expect($isBusy()).toBe(true)

          $disabled(true)

          expect($isBusy()).toBeUndefined()

          $disabled(false)
          $busy(false)

          expect($isBusy()).toBeUndefined()
        })
      })

      describe('onBusy', () => {
        it('should refuse the event while busy', () => {
          const handler = vi.fn()
          const event = createClick()

          onBusy(true, handler)(event)

          expect(event.defaultPrevented).toBe(true)
          expect(handler).not.toHaveBeenCalled()
        })

        it('should call the handler when not busy', () => {
          const handler = vi.fn()
          const event = createClick()

          onBusy(undefined, handler)(event)

          expect(event.defaultPrevented).toBe(false)
          expect(handler).toHaveBeenCalledExactlyOnceWith(event)
        })

        it('should follow a signal', () => {
          const $busy = signal(true)
          const handler = vi.fn()
          const onClick = onBusy($busy, handler)

          onClick(createClick())

          expect(handler).not.toHaveBeenCalled()

          $busy(false)
          onClick(createClick())

          expect(handler).toHaveBeenCalledOnce()
        })
      })

      describe('onBusyKey', () => {
        it('should refuse the keys it is told to while busy', () => {
          const handler = vi.fn()
          const event = createKeyDown('ArrowDown')

          onBusyKey(true, isArrow, handler)(event)

          expect(event.defaultPrevented).toBe(true)
          expect(handler).not.toHaveBeenCalled()
        })

        it('should let the others through while busy', () => {
          const handler = vi.fn()
          const event = createKeyDown('Tab')

          onBusyKey(true, isArrow, handler)(event)

          expect(event.defaultPrevented).toBe(false)
          expect(handler).toHaveBeenCalledExactlyOnceWith(event)
        })

        it('should call the handler when not busy', () => {
          const handler = vi.fn()
          const event = createKeyDown('ArrowDown')

          onBusyKey(undefined, isArrow, handler)(event)

          expect(event.defaultPrevented).toBe(false)
          expect(handler).toHaveBeenCalledExactlyOnceWith(event)
        })
      })
    })
  })
})
