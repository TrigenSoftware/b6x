import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen,
  waitFor
} from '@testing-library/react'
import {
  type ReactNode,
  createRef
} from 'react'
import {
  type InfiniteScrollProps,
  InfiniteScroll
} from './InfiniteScroll.tsx'

// Longer than the browser takes to tell what is in sight
function wait() {
  return new Promise(resolve => setTimeout(resolve, 100))
}

describe('react', () => {
  describe('components', () => {
    describe('InfiniteScroll', () => {
      it('should ask for the next page as its end is near', async () => {
        const onLoadMore = vi.fn()

        render(
          <InfiniteScroll
            loading={false}
            onLoadMore={onLoadMore}
          />
        )
        await waitFor(() => expect(onLoadMore).toHaveBeenCalledOnce())
      })

      it('should ask for none while one is on its way, and then again if its end is still near', async () => {
        const onLoadMore = vi.fn()
        const { rerender } = render(
          <InfiniteScroll
            loading
            onLoadMore={onLoadMore}
          />
        )

        await wait()

        expect(onLoadMore).not.toHaveBeenCalled()

        for (let page = 1; page < 3; page++) {
          rerender(
            <InfiniteScroll
              loading={false}
              onLoadMore={onLoadMore}
            />
          )
          await waitFor(() => expect(onLoadMore).toHaveBeenCalledTimes(page))
          rerender(
            <InfiniteScroll
              loading
              onLoadMore={onLoadMore}
            />
          )
        }
      })

      it('should ask once, whatever its owner renders', async () => {
        const onLoadMore = vi.fn()
        const { rerender } = render(
          <InfiniteScroll
            loading={false}
            onLoadMore={onLoadMore}
          />
        )

        await waitFor(() => expect(onLoadMore).toHaveBeenCalledOnce())
        rerender(
          <InfiniteScroll
            loading={false}
            onLoadMore={() => onLoadMore()}
          />
        )
        await wait()

        expect(onLoadMore).toHaveBeenCalledOnce()
      })

      it('should call the handler of the last render', async () => {
        const onLoadMore = vi.fn()
        const renderAt = (paddingBlockStart: string, page: number) => (
          <div
            style={{
              paddingBlockStart
            }}
          >
            <InfiniteScroll
              loading={false}
              onLoadMore={() => onLoadMore(page)}
            />
          </div>
        )
        const { rerender } = render(renderAt('200vh', 1))

        await wait()
        rerender(renderAt('0', 2))
        await waitFor(() => expect(onLoadMore).toHaveBeenCalledOnce())

        expect(onLoadMore).toHaveBeenCalledWith(2)
      })

      it('should ask from as far as it is told', async () => {
        const onLoadMore = vi.fn()

        render(
          <div
            style={{
              paddingBlockStart: '200vh'
            }}
          >
            <InfiniteScroll
              loading={false}
              onLoadMore={onLoadMore}
            />
            <InfiniteScroll
              loading={false}
              ahead={2}
              onLoadMore={() => onLoadMore('ahead')}
            />
          </div>
        )
        await wait()

        expect(onLoadMore).toHaveBeenCalledExactlyOnceWith('ahead')
      })

      it('should ask for none by itself while paused', async () => {
        const onLoadMore = vi.fn()
        const { rerender } = render(
          <InfiniteScroll
            loading={false}
            paused
            onLoadMore={onLoadMore}
          />
        )

        await wait()

        expect(onLoadMore).not.toHaveBeenCalled()

        rerender(
          <InfiniteScroll
            loading={false}
            onLoadMore={onLoadMore}
          />
        )
        await waitFor(() => expect(onLoadMore).toHaveBeenCalledOnce())
      })

      describe('with focus on a button in it', () => {
        function renderList(plants: string[], end: ReactNode) {
          return (
            <>
              <ul>
                {plants.map(plant => (
                  <li key={plant}>
                    <a href='#plant'>
                      {plant}
                    </a>
                  </li>
                ))}
              </ul>
              {end}
              <a href='#about'>About</a>
            </>
          )
        }

        function renderEnd(failed: boolean) {
          return (
            <InfiniteScroll
              loading={!failed}
              paused={failed}
              onLoadMore={vi.fn()}
            >
              {failed && <button>Try again</button>}
            </InfiniteScroll>
          )
        }

        it('should lead Tab to the new rows once the button has gone with its press', async () => {
          const { rerender } = render(renderList(['Basil', 'Mint'], renderEnd(true)))

          screen.getByText('Try again').focus()
          rerender(renderList(['Basil', 'Mint'], renderEnd(false)))
          await waitFor(() => expect(screen.getByText('Mint')).toHaveFocus())
          rerender(renderList(['Basil', 'Mint', 'Sage'], renderEnd(false)))
          await userEvent.tab()

          expect(screen.getByText('Sage')).toHaveFocus()
        })

        it('should lead it there as it goes itself with the last page', async () => {
          const { rerender } = render(renderList(['Basil', 'Mint'], renderEnd(true)))

          screen.getByText('Try again').focus()
          rerender(renderList(['Basil', 'Mint', 'Sage'], null))
          await waitFor(() => expect(screen.getByText('Mint')).toHaveFocus())
          await userEvent.tab()

          expect(screen.getByText('Sage')).toHaveFocus()
        })
      })

      it('should pass its props and its ref on', () => {
        const ref = createRef<HTMLDivElement>()

        render(
          <InfiniteScroll
            ref={ref}
            id='end'
            loading
            onLoadMore={vi.fn()}
          >
            Loading more…
          </InfiniteScroll>
        )

        expect(screen.getByText('Loading more…')).toBe(ref.current)
        expect(ref.current).toHaveAttribute('id', 'end')
      })

      it('should take only what works', () => {
        expectTypeOf<object>().not.toExtend<Pick<InfiniteScrollProps, 'loading'>>()
        expectTypeOf<object>().not.toExtend<Pick<InfiniteScrollProps, 'onLoadMore'>>()
      })
    })
  })
})
