import {
  describe,
  expect,
  it
} from 'vitest'
import { clamp } from './numbers.ts'

describe('common', () => {
  describe('numbers', () => {
    describe('clamp', () => {
      it('should leave a number between the two as it is', () => {
        expect(clamp(2, 1, 4)).toBe(2)
      })

      it('should hold one that is past either of them', () => {
        expect(clamp(0, 1, 4)).toBe(1)
        expect(clamp(5, 1, 4)).toBe(4)
      })
    })
  })
})
