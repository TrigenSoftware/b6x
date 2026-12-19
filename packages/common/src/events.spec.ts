import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { refuseEvent } from './events.ts'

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
  })
})
