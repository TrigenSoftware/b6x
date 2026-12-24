import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { useLayoutEffect } from 'react'
import {
  render,
  screen
} from '@testing-library/react'
import { pull } from '../../shared/touch.mock.ts'
import {
  type PullToRefreshProps,
  PullToRefresh
} from './PullToRefresh.tsx'

describe('react', () => {
  describe('components', () => {
    describe('PullToRefresh', () => {
      it('should refresh once a finger has pulled the page far enough down', () => {
        const onRefresh = vi.fn()

        render(
          <>
            <PullToRefresh onRefresh={onRefresh}/>
            <p>Basil</p>
          </>
        )
        pull(screen.getByText('Basil'), 130)

        expect(onRefresh).not.toHaveBeenCalled()

        pull(screen.getByText('Basil'), 140)

        expect(onRefresh).toHaveBeenCalledExactlyOnceWith()
      })

      it('should take no other pull until the answer, and say so to the stylesheet', () => {
        const onRefresh = vi.fn()
        const { rerender } = render(
          <PullToRefresh
            refreshing
            onRefresh={onRefresh}
          >
            Pull
          </PullToRefresh>
        )

        pull(screen.getByText('Pull'), 140)

        expect(onRefresh).not.toHaveBeenCalled()
        expect(screen.getByText('Pull')).toHaveAttribute('data-refreshing', '')

        rerender(
          <PullToRefresh
            refreshing={false}
            onRefresh={onRefresh}
          >
            Pull
          </PullToRefresh>
        )
        pull(screen.getByText('Pull'), 140)

        expect(onRefresh).toHaveBeenCalledOnce()
        expect(screen.getByText('Pull')).not.toHaveAttribute('data-refreshing')
      })

      it('should hear a finger before the page is drawn', () => {
        const onRefresh = vi.fn()
        const Page = () => {
          // After the layout effects of the component, and before the other ones
          useLayoutEffect(() => pull(document.body, 140), [])

          return <PullToRefresh onRefresh={onRefresh}/>
        }

        render(
          <Page/>
        )

        expect(onRefresh).toHaveBeenCalledOnce()
      })

      it('should call the handler of the last render', () => {
        const onRefresh = vi.fn()
        const { rerender } = render(
          <PullToRefresh onRefresh={() => onRefresh('first')}>Pull</PullToRefresh>
        )

        rerender(
          <PullToRefresh onRefresh={() => onRefresh('last')}>Pull</PullToRefresh>
        )
        pull(screen.getByText('Pull'), 140)

        expect(onRefresh).toHaveBeenCalledExactlyOnceWith('last')
      })

      it('should be for the eye alone', () => {
        render(
          <PullToRefresh onRefresh={() => {}}>Pull</PullToRefresh>
        )

        expect(screen.getByText('Pull')).toHaveAttribute('aria-hidden', 'true')
      })

      it('should pass its props on', () => {
        const ref = vi.fn()

        render(
          <PullToRefresh
            ref={ref}
            className='custom'
            id='pull'
            onRefresh={() => {}}
          >
            Pull
          </PullToRefresh>
        )

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByText('Pull'))
        expect(screen.getByText('Pull')).toHaveClass('custom')
        expect(screen.getByText('Pull')).toHaveAttribute('id', 'pull')
      })

      it('should take only what works', () => {
        expectTypeOf<PullToRefreshProps['data-pulling']>().toEqualTypeOf<undefined>()
        expectTypeOf<PullToRefreshProps['data-refreshing']>().toEqualTypeOf<undefined>()
      })

      it('should hear no finger once it has gone', () => {
        const onRefresh = vi.fn()
        const { unmount } = render(
          <PullToRefresh onRefresh={onRefresh}>Pull</PullToRefresh>
        )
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
