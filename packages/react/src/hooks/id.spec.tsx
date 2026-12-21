import {
  describe,
  expect,
  it
} from 'vitest'
import { renderHook } from '@testing-library/react'
import { useId } from './index.ts'

describe('react', () => {
  describe('hooks', () => {
    describe('id', () => {
      describe('useId', () => {
        it('should give the id of the consumer', () => {
          const { result } = renderHook(() => useId('email'))

          expect(result.current).toBe('email')
        })

        it('should give each component an id of its own without one', () => {
          const { result } = renderHook(() => [useId(), useId()])
          const [first, second] = result.current

          expect(first).toBeTruthy()
          expect(second).toBeTruthy()
          expect(first).not.toBe(second)
        })

        it('should keep its own id from render to render', () => {
          const { result, rerender } = renderHook(() => useId())
          const id = result.current

          rerender()

          expect(result.current).toBe(id)
        })
      })
    })
  })
})
