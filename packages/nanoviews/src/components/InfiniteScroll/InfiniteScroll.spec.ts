import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import {
  render,
  screen,
  waitFor
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import { div } from 'nanoviews'
import {
  type InfiniteScrollProps,
  InfiniteScroll
} from './InfiniteScroll.ts'

// Longer than the browser takes to tell what is in sight
function wait() {
  return new Promise(resolve => setTimeout(resolve, 100))
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('InfiniteScroll', () => {
      it('should ask for the next page as its end is near', async () => {
        const onLoadMore = vi.fn()

        render(InfiniteScroll({
          loading: false,
          onLoadMore
        }))
        await waitFor(() => expect(onLoadMore).toHaveBeenCalledOnce())
      })

      it('should ask for none while one is on its way, and then again if its end is still near', async () => {
        const $loading = signal(true)
        const onLoadMore = vi.fn()

        render(InfiniteScroll({
          loading: $loading,
          onLoadMore
        }))
        await wait()

        expect(onLoadMore).not.toHaveBeenCalled()

        for (let page = 1; page < 3; page++) {
          $loading(false)
          await waitFor(() => expect(onLoadMore).toHaveBeenCalledTimes(page))
          $loading(true)
        }
      })

      it('should ask from as far as it is told', async () => {
        const onLoadMore = vi.fn()

        render(() => (
          div({
            style: {
              paddingBlockStart: '200vh'
            }
          })(
            InfiniteScroll({
              loading: false,
              onLoadMore
            }),
            InfiniteScroll({
              loading: false,
              ahead: 2,
              onLoadMore: () => onLoadMore('ahead')
            })
          )
        ))
        await wait()

        expect(onLoadMore).toHaveBeenCalledExactlyOnceWith('ahead')
      })

      it('should pass its props and its ref on', () => {
        const $end = signal<HTMLDivElement | null>(null)

        render(() => (
          InfiniteScroll({
            ref: $end,
            id: 'end',
            loading: true,
            onLoadMore: vi.fn()
          })('Loading more…')
        ))

        expect(screen.getByText('Loading more…')).toBe($end())
        expect($end()).toHaveAttribute('id', 'end')
      })

      it('should take only what works', () => {
        expectTypeOf<object>().not.toExtend<Pick<InfiniteScrollProps, 'loading'>>()
        expectTypeOf<object>().not.toExtend<Pick<InfiniteScrollProps, 'onLoadMore'>>()
      })
    })
  })
})
