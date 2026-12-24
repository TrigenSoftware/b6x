import type { ReactElement } from 'react'
import {
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest'
import {
  render,
  screen
} from '@testing-library/react'
import {
  type SwapProps,
  Swap,
  SwapPlaceholder
} from './Swap.tsx'

describe('react', () => {
  describe('components', () => {
    describe('Swap', () => {
      function renderSwap(contents?: SwapProps['children'][1]) {
        return (
          <>
            <Swap>
              <SwapPlaceholder
                style={{
                  blockSize: 100
                }}
              >
                Loading
              </SwapPlaceholder>
              {contents}
            </Swap>
            <p>Notes</p>
          </>
        )
      }

      it('should show its placeholder until the contents come, and then keep its room', () => {
        const { rerender } = render(renderSwap())
        const placeholder = screen.getByText('Loading')
        const { top } = screen.getByText('Notes').getBoundingClientRect()

        expect(placeholder).toBeVisible()

        rerender(renderSwap(
          <div>Basil</div>
        ))

        expect(placeholder).not.toBeVisible()
        expect(screen.getByText('Basil')).toBeVisible()
        expect(screen.getByText('Basil').getBoundingClientRect().top).toBe(placeholder.getBoundingClientRect().top)
        expect(screen.getByText('Notes').getBoundingClientRect().top).toBe(top)

        rerender(renderSwap(false))

        expect(placeholder).toBeVisible()
      })

      it('should be as large as the contents when they are larger, but no wider than its place', () => {
        const { container } = render(renderSwap(
          <p
            style={{
              blockSize: 200,
              whiteSpace: 'nowrap'
            }}
          >
            {'Basil '.repeat(500)}
          </p>
        ))
        const root = container.firstElementChild as HTMLElement
        const contents = root.lastElementChild as HTMLElement

        expect(root.offsetHeight).toBeGreaterThanOrEqual(200)
        expect(contents.offsetWidth).toBe(document.body.clientWidth)
      })

      it('should show its placeholder while the contents are on their way from the server', () => {
        render(renderSwap(
          <template/>
        ))

        expect(screen.getByText('Loading')).toBeVisible()
      })

      it('should take one element for the contents', () => {
        expectTypeOf<undefined>().toExtend<SwapProps['children'][1]>()
        expectTypeOf<string>().not.toExtend<SwapProps['children'][1]>()
        expectTypeOf<number>().not.toExtend<SwapProps['children'][1]>()
        expectTypeOf<ReactElement[]>().not.toExtend<SwapProps['children'][1]>()
      })

      // It would be gone with its room once they come
      it('should refuse a placeholder in turns with the contents', () => {
        expectTypeOf<ReactElement>().not.toExtend<SwapProps['children']>()
        expectTypeOf<false>().not.toExtend<SwapProps['children'][0]>()
      })
    })
  })
})
