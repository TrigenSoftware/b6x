import {
  describe,
  expect,
  it
} from 'vitest'
import {
  getDescribedBy,
  getHintId,
  getMessageId
} from './form.ts'

describe('common', () => {
  describe('components', () => {
    describe('Form', () => {
      describe('form', () => {
        describe('getDescribedBy', () => {
          it('should name the hint, the message and what the application adds, in this order', () => {
            expect(getDescribedBy('email', 'rules')).toBe(`${getHintId('email')} ${getMessageId('email')} rules`)
          })

          it('should name only what the application adds outside of a field', () => {
            expect(getDescribedBy(undefined, 'rules')).toBe('rules')
          })

          it('should leave the attribute out when there is nothing to name', () => {
            expect(getDescribedBy(undefined, undefined)).toBeUndefined()
          })
        })
      })
    })
  })
})
