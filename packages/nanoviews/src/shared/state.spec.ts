import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { signal } from 'nanoviews/store'
import { setterOf } from './state.ts'

describe('nanoviews', () => {
  describe('shared', () => {
    describe('state', () => {
      describe('setterOf', () => {
        it('should write to the signal without a handler', () => {
          const $page = signal(0)

          setterOf($page, undefined)(1)

          expect($page()).toBe(1)
        })

        it('should tell the handler of a state that is only read', () => {
          const $page = signal(0)
          const onChange = vi.fn()

          setterOf(() => $page(), onChange)(1)
          setterOf<number>(0, onChange)(2)

          expect(onChange.mock.calls).toEqual([[1], [2]])
          expect($page()).toBe(0)
        })

        it('should write to the signal, and tell the handler then', () => {
          const $page = signal(0)
          const onChange = vi.fn(() => $page())

          setterOf($page, onChange)(1)

          expect(onChange).toHaveBeenCalledExactlyOnceWith(1)
          expect(onChange).toHaveReturnedWith(1)
        })

        it('should do nothing to what is only read without a handler', () => {
          const $page = signal(0)

          setterOf(() => $page(), undefined)(1)

          expect($page()).toBe(0)
        })
      })
    })
  })
})
