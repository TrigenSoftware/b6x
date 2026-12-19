import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { onBusy } from './busy.ts'

describe('react', () => {
  describe('busy', () => {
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
  })
})
