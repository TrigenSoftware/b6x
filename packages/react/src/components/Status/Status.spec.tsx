import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  act,
  render,
  screen
} from '@testing-library/react'
import { LIVE_REGION_DELAY } from '@b6x/common'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'
import { Status } from './Status.tsx'

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('react', () => {
  describe('components', () => {
    describe('Status', () => {
      beforeEach(() => {
        vi.useFakeTimers()
      })

      afterEach(() => {
        vi.useRealTimers()
      })

      it('should stand empty before its message', () => {
        render(
          <Status>Saving…</Status>
        )

        const status = screen.getByRole('status')

        wait(LIVE_REGION_DELAY - 1)
        expect(status).toBeEmptyDOMElement()

        wait(1)
        expect(status).toHaveTextContent('Saving…')
      })

      it('should show the last message when it changes before its time', () => {
        const { rerender } = render(
          <Status>Saving…</Status>
        )
        const status = screen.getByRole('status')

        rerender(
          <Status>Saved</Status>
        )
        expect(status).toBeEmptyDOMElement()

        wait(LIVE_REGION_DELAY)
        expect(status).toHaveTextContent('Saved')
      })

      it('should show the next message at once', () => {
        const { rerender } = render(
          <Status/>
        )
        const status = screen.getByRole('status')

        wait(LIVE_REGION_DELAY)
        expect(status).toBeEmptyDOMElement()

        rerender(
          <Status>2 plants found</Status>
        )
        expect(status).toHaveTextContent('2 plants found')

        rerender(
          <Status/>
        )
        expect(status).toBeEmptyDOMElement()
      })

      it('should leave no timer behind when it goes away early', () => {
        const { unmount } = render(
          <Status>Saving…</Status>
        )

        expect(vi.getTimerCount()).toBe(1)

        unmount()
        expect(vi.getTimerCount()).toBe(0)
      })

      it('should pass its props on', () => {
        render(
          <Status
            className='custom'
            id='status'
          />
        )

        const status = screen.getByRole('status')

        expect(status).toHaveClass('custom')
        expect(status).toHaveAttribute('id', 'status')
      })

      it('should be heard and not seen as VisuallyHidden', () => {
        render(
          <VisuallyHidden as={Status}>Saved</VisuallyHidden>
        )
        wait(LIVE_REGION_DELAY)

        const status = screen.getByRole('status')

        expect(status).toHaveTextContent('Saved')
        expect(getComputedStyle(status).clipPath).toBe('inset(50%)')
      })
    })
  })
})
