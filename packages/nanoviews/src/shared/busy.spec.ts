import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { signal } from 'nanoviews/store'
import { onBusy } from './busy.ts'

function createClick() {
  return new Event('click', {
    cancelable: true
  })
}

describe('nanoviews', () => {
  describe('busy', () => {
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
  })
})
