import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  useLayoutEffect,
  useRef
} from 'react'
import {
  render,
  screen
} from '@testing-library/react'
import { pressLong } from '../shared/touch.mock.ts'
import { useLongPress } from './index.ts'

interface CardProps {
  onLongPress?(): void
}

function Card({ onLongPress }: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  useLongPress(cardRef, onLongPress)

  return <div ref={cardRef}>Basil</div>
}

describe('react', () => {
  describe('hooks', () => {
    describe('touch', () => {
      describe('useLongPress', () => {
        it('should hear a finger that is held on the element', () => {
          const onLongPress = vi.fn()

          render(
            <Card onLongPress={onLongPress}/>
          )

          expect(pressLong(screen.getByText('Basil'))).toBe(false)
          expect(onLongPress).toHaveBeenCalledExactlyOnceWith()
        })

        it('should hear one before the page is drawn', () => {
          const onLongPress = vi.fn()
          const Page = () => {
            // After the layout effects of the card, and before the other ones
            useLayoutEffect(() => {
              pressLong(screen.getByText('Basil'))
            }, [])

            return <Card onLongPress={onLongPress}/>
          }

          render(
            <Page/>
          )

          expect(onLongPress).toHaveBeenCalledOnce()
        })

        it('should call the handler of the last render', () => {
          const onLongPress = vi.fn()
          const { rerender } = render(
            <Card onLongPress={() => onLongPress('first')}/>
          )

          rerender(
            <Card onLongPress={() => onLongPress('last')}/>
          )
          pressLong(screen.getByText('Basil'))

          expect(onLongPress).toHaveBeenCalledExactlyOnceWith('last')
        })

        it('should leave the finger to the phone while there is no handler', () => {
          const onLongPress = vi.fn()
          const { rerender } = render(
            <Card/>
          )
          const card = screen.getByText('Basil')

          expect(pressLong(card)).toBe(true)

          rerender(
            <Card onLongPress={onLongPress}/>
          )

          expect(pressLong(card)).toBe(false)
          expect(onLongPress).toHaveBeenCalledOnce()

          rerender(
            <Card/>
          )

          expect(pressLong(card)).toBe(true)
        })
      })
    })
  })
})
