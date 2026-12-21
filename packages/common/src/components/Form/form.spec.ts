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
          it('should name the hint, the message and what else describes the control, in this order', () => {
            expect(getDescribedBy('email', 'letters', 'rules')).toBe(`${getHintId('email')} ${getMessageId('email')} letters rules`)
          })

          it('should name only what else describes the control outside of a field', () => {
            expect(getDescribedBy(undefined, undefined, 'rules')).toBe('rules')
          })

          it('should leave the attribute out when there is nothing to name', () => {
            expect(getDescribedBy(undefined, undefined)).toBeUndefined()
          })
        })
      })
    })
  })
})
