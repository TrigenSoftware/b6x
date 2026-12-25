import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  fragment,
  p
} from 'nanoviews'
import { pull } from '../../shared/touch.mock.ts'
import {
  type PullToRefreshProps,
  PullToRefresh
} from './PullToRefresh.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('PullToRefresh', () => {
      it('should refresh once a finger has pulled the page far enough down', () => {
        const onRefresh = vi.fn()

        render(fragment(
          PullToRefresh({
            onRefresh
          }),
          p()('Basil')
        ))
        pull(screen.getByText('Basil'), 130)

        expect(onRefresh).not.toHaveBeenCalled()

        pull(screen.getByText('Basil'), 140)

        expect(onRefresh).toHaveBeenCalledExactlyOnceWith()
      })

      it('should take no other pull until the answer, and say so to the stylesheet', () => {
        const onRefresh = vi.fn()
        const $refreshing = signal(true)

        render(PullToRefresh({
          refreshing: $refreshing,
          onRefresh
        })(
          'Pull'
        ))
        pull(screen.getByText('Pull'), 140)

        expect(onRefresh).not.toHaveBeenCalled()
        expect(screen.getByText('Pull')).toHaveAttribute('data-refreshing', '')

        $refreshing(false)
        pull(screen.getByText('Pull'), 140)

        expect(onRefresh).toHaveBeenCalledOnce()
        expect(screen.getByText('Pull')).not.toHaveAttribute('data-refreshing')
      })

      it('should be for the eye alone', () => {
        render(PullToRefresh({
          onRefresh() {}
        })(
          'Pull'
        ))

        expect(screen.getByText('Pull')).toHaveAttribute('aria-hidden', 'true')
      })

      it('should pass its props on', () => {
        const $pull = signal<HTMLDivElement | null>(null)

        render(PullToRefresh({
          class: 'custom',
          ref: $pull,
          id: 'pull',
          onRefresh() {}
        })(
          'Pull'
        ))

        expect($pull()).toBe(screen.getByText('Pull'))
        expect($pull()).toHaveClass('custom')
        expect($pull()).toHaveAttribute('id', 'pull')
      })

      it('should take only what works', () => {
        expectTypeOf<PullToRefreshProps['data-pulling']>().toEqualTypeOf<undefined>()
        expectTypeOf<PullToRefreshProps['data-refreshing']>().toEqualTypeOf<undefined>()
      })

      it('should hear no finger once it has gone', () => {
        const onRefresh = vi.fn()
        const { unmount } = render(PullToRefresh({
          onRefresh
        })(
          'Pull'
        ))
        const element = screen.getByText('Pull')

        unmount()
        // Hidden, it would hear none anyway
        document.body.append(element)
        pull(element, 140)
        element.remove()

        expect(onRefresh).not.toHaveBeenCalled()
      })
    })
  })
})
