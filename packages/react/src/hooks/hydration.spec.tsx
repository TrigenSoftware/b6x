import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  render,
  renderHook
} from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { useHydrated } from './index.ts'

describe('react', () => {
  describe('hooks', () => {
    describe('hydration', () => {
      describe('useHydrated', () => {
        it('should be `true` only once the browser has taken over what the server rendered', () => {
          const onRender = vi.fn()
          const Page = () => onRender(useHydrated())
          const page = <Page/>
          const container = document.body.appendChild(document.createElement('div'))

          container.innerHTML = renderToString(page)

          expect(onRender.mock.calls).toEqual([[false]])

          render(page, {
            container,
            hydrate: true
          })

          expect(onRender.mock.calls).toEqual([[false], [false], [true]])
        })

        it('should be `true` from the first render of what the browser renders itself', () => {
          const onRender = vi.fn()

          renderHook(() => onRender(useHydrated()))

          expect(onRender.mock.calls).toEqual([[true]])
        })
      })
    })
  })
})
