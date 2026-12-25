import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { LIVE_REGION_DELAY } from '@b6x/common'
import { signal } from 'nanoviews/store'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import { Status } from './Status.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Status', () => {
      beforeEach(() => {
        vi.useFakeTimers()
      })

      afterEach(() => {
        vi.useRealTimers()
      })

      it('should stand empty before its message', () => {
        render(Status()('Saving…'))

        const status = screen.getByRole('status')

        vi.advanceTimersByTime(LIVE_REGION_DELAY - 1)
        expect(status).toHaveTextContent('')

        vi.advanceTimersByTime(1)
        expect(status).toHaveTextContent('Saving…')
      })

      it('should show the last message when it changes before its time', () => {
        const $message = signal('Saving…')

        render(Status()($message))

        const status = screen.getByRole('status')

        $message('Saved')
        expect(status).toHaveTextContent('')

        vi.advanceTimersByTime(LIVE_REGION_DELAY)
        expect(status).toHaveTextContent('Saved')
      })

      it('should show the next message at once', () => {
        const $message = signal('')

        render(Status()($message))

        const status = screen.getByRole('status')

        vi.advanceTimersByTime(LIVE_REGION_DELAY)
        expect(status).toHaveTextContent('')

        $message('2 plants found')
        expect(status).toHaveTextContent('2 plants found')

        $message('')
        expect(status).toHaveTextContent('')
      })

      it('should leave no timer behind when it goes away early', () => {
        const { unmount } = render(Status()('Saving…'))

        expect(vi.getTimerCount()).toBe(1)

        unmount()
        expect(vi.getTimerCount()).toBe(0)
      })

      it('should pass its props on', () => {
        render(Status({
          class: 'custom',
          id: 'status'
        }))

        const status = screen.getByRole('status')

        expect(status).toHaveClass('custom')
        expect(status).toHaveAttribute('id', 'status')
      })

      it('should be heard and not seen as VisuallyHidden', () => {
        render(VisuallyHidden({
          as: Status
        })(
          'Saved'
        ))
        vi.advanceTimersByTime(LIVE_REGION_DELAY)

        const status = screen.getByRole('status')

        expect(status).toHaveTextContent('Saved')
        expect(getComputedStyle(status).clipPath).toBe('inset(50%)')
      })
    })
  })
})
