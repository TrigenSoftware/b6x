import {
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest'
import { getFileKey } from './files.ts'

const SAVED = 'https://example.com/basil.jpg'

function createPhoto() {
  return new File(['basil'], 'image.jpg', {
    lastModified: 0
  })
}

describe('common', () => {
  describe('files', () => {
    describe('getFileKey', () => {
      it('should give the same key each time', () => {
        const photo = createPhoto()

        expect(getFileKey(photo)).toBe(getFileKey(photo))
      })

      it('should tell a file from the same one chosen again', () => {
        expect(getFileKey(createPhoto())).not.toBe(getFileKey(createPhoto()))
      })

      it('should give back the address of a saved file', () => {
        expect(getFileKey(SAVED)).toBe(SAVED)
      })

      it('should take a file or an address', () => {
        expectTypeOf(getFileKey).parameter(0).toEqualTypeOf<Blob | string>()
        expectTypeOf(getFileKey).returns.toEqualTypeOf<number | string>()
      })
    })
  })
})
