import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  fireEvent,
  render,
  screen
} from '@testing-library/react'
import { Carousel } from './Carousel.tsx'

describe('react', () => {
  describe('components', () => {
    describe('Carousel', () => {
      const pages = ['Basil', 'Mint', 'Thyme'].map(plant => (
        <p key={plant}>
          {plant}
        </p>
      ))
      const style = {
        inlineSize: 300
      }

      it('should stand at the page of its index, and go to another one with it', () => {
        const onTurn = vi.fn()
        const { rerender } = render(
          <Carousel
            style={style}
            index={2}
            onTurn={onTurn}
          >
            {pages}
          </Carousel>
        )

        expect(screen.getByRole('group').scrollLeft).toBe(600)

        rerender(
          <Carousel
            style={style}
            index={1}
            onTurn={onTurn}
          >
            {pages}
          </Carousel>
        )

        expect(screen.getByRole('group').scrollLeft).toBe(300)
        expect(onTurn).not.toHaveBeenCalled()
      })

      it('should tell of the page that a person turns it to, by the handler of the last render', () => {
        const onTurn = vi.fn()
        const { rerender } = render(
          <Carousel
            index={1}
            onTurn={index => onTurn('first', index)}
          >
            {pages}
          </Carousel>
        )

        rerender(
          <Carousel
            index={1}
            onTurn={index => onTurn('last', index)}
          >
            {pages}
          </Carousel>
        )
        fireEvent.keyDown(screen.getByRole('group'), {
          key: 'ArrowRight'
        })

        expect(onTurn).toHaveBeenCalledExactlyOnceWith('last', 2)
      })

      it('should be reached by Tab, for its keys', () => {
        render(
          <Carousel
            aria-label='Herbs'
            index={0}
            onTurn={() => {}}
          >
            {pages}
          </Carousel>
        )

        expect(screen.getByRole('group', {
          name: 'Herbs'
        })).toHaveAttribute('tabindex', '0')
      })

      it('should pass its props on', () => {
        const ref = vi.fn()

        render(
          <Carousel
            ref={ref}
            className='custom'
            id='herbs'
            index={0}
            onTurn={() => {}}
          >
            {pages}
          </Carousel>
        )

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByRole('group'))
        expect(screen.getByRole('group')).toHaveClass('custom')
        expect(screen.getByRole('group')).toHaveAttribute('id', 'herbs')
      })

      it('should hear no key once it has gone', () => {
        const onTurn = vi.fn()
        const { unmount } = render(
          <Carousel
            index={0}
            onTurn={onTurn}
          >
            {pages}
          </Carousel>
        )
        const element = screen.getByRole('group')

        unmount()
        document.body.append(element)
        fireEvent.keyDown(element, {
          key: 'ArrowRight'
        })
        element.remove()

        expect(onTurn).not.toHaveBeenCalled()
      })
    })
  })
})
