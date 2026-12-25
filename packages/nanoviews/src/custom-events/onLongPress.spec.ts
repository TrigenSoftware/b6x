import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { div } from 'nanoviews'
import { pressLong } from '../shared/touch.mock.ts'
import './onLongPress.ts'

describe('nanoviews', () => {
  describe('custom-events', () => {
    describe('onLongPress', () => {
      it('should hear a finger that is held on the element', () => {
        const onLongPress = vi.fn()

        render(div({
          onLongPress
        })(
          'Basil'
        ))

        expect(pressLong(screen.getByText('Basil'))).toBe(false)
        expect(onLongPress).toHaveBeenCalledExactlyOnceWith()
      })

      it('should hear none once the element has gone', () => {
        const onLongPress = vi.fn()
        const { unmount } = render(div({
          onLongPress
        })(
          'Basil'
        ))
        const card = screen.getByText('Basil')

        unmount()
        document.body.append(card)

        expect(pressLong(card)).toBe(true)

        card.remove()

        expect(onLongPress).not.toHaveBeenCalled()
      })
    })
  })
})
