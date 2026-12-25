import {
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  type Child,
  type LazyChild,
  div,
  fragment,
  p,
  template,
  if_
} from 'nanoviews'
import {
  type SwapChildren,
  Swap,
  SwapPlaceholder
} from './Swap.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Swap', () => {
      function renderSwap(contents: SwapChildren[1]) {
        return render(() => fragment(
          Swap()(
            SwapPlaceholder({
              style: {
                blockSize: '100px'
              }
            })(
              'Loading'
            ),
            contents
          ),
          p()('Notes')
        ))
      }

      it('should show its placeholder until the contents come, and then keep its room', () => {
        const $loaded = signal(false)

        renderSwap(if_($loaded)(() => div()('Basil')))

        const placeholder = screen.getByText('Loading')
        const { top } = screen.getByText('Notes').getBoundingClientRect()

        expect(placeholder).toBeVisible()

        $loaded(true)

        expect(placeholder).not.toBeVisible()
        expect(screen.getByText('Basil')).toBeVisible()
        expect(screen.getByText('Basil').getBoundingClientRect().top).toBe(placeholder.getBoundingClientRect().top)
        expect(screen.getByText('Notes').getBoundingClientRect().top).toBe(top)

        $loaded(false)

        expect(placeholder).toBeVisible()
      })

      it('should be as large as the contents when they are larger, but no wider than its place', () => {
        const { container } = renderSwap(p({
          style: {
            blockSize: '200px',
            whiteSpace: 'nowrap'
          }
        })(
          'Basil '.repeat(500)
        ))
        const root = container.firstElementChild as HTMLElement
        const contents = root.lastElementChild as HTMLElement

        expect(root.offsetHeight).toBeGreaterThanOrEqual(200)
        expect(contents.offsetWidth).toBe(document.body.clientWidth)
      })

      it('should show its placeholder while the contents are on their way from the server', () => {
        renderSwap(template()())

        expect(screen.getByText('Loading')).toBeVisible()
      })

      it('should take one element for the contents', () => {
        expectTypeOf<undefined>().toExtend<SwapChildren[1]>()
        expectTypeOf<string>().not.toExtend<SwapChildren[1]>()
        expectTypeOf<number>().not.toExtend<SwapChildren[1]>()
        expectTypeOf<() => string>().not.toExtend<SwapChildren[1]>()
        expectTypeOf<Child[]>().not.toExtend<SwapChildren[1]>()
      })

      // It would be gone with its room once they come
      it('should refuse a placeholder in turns with the contents', () => {
        expectTypeOf<[LazyChild]>().not.toExtend<SwapChildren>()
        expectTypeOf<LazyChild>().not.toExtend<SwapChildren[0]>()
        expectTypeOf<false>().not.toExtend<SwapChildren[0]>()
      })
    })
  })
})
