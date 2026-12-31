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
import {
  Carousel,
  LoopCarousel
} from './Carousel.tsx'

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
        const onIndexChange = vi.fn()
        const { rerender } = render(
          <Carousel
            style={style}
            index={2}
            onIndexChange={onIndexChange}
          >
            {pages}
          </Carousel>
        )

        expect(screen.getByRole('group').scrollLeft).toBe(600)

        rerender(
          <Carousel
            style={style}
            index={1}
            onIndexChange={onIndexChange}
          >
            {pages}
          </Carousel>
        )

        expect(screen.getByRole('group').scrollLeft).toBe(300)
        expect(onIndexChange).not.toHaveBeenCalled()
      })

      it('should tell of the page that a person turns it to, by the handler of the last render', () => {
        const onIndexChange = vi.fn()
        const { rerender } = render(
          <Carousel
            index={1}
            onIndexChange={index => onIndexChange('first', index)}
          >
            {pages}
          </Carousel>
        )

        rerender(
          <Carousel
            index={1}
            onIndexChange={index => onIndexChange('last', index)}
          >
            {pages}
          </Carousel>
        )
        fireEvent.keyDown(screen.getByRole('group'), {
          key: 'ArrowRight'
        })

        expect(onIndexChange).toHaveBeenCalledExactlyOnceWith('last', 2)
      })

      it('should be reached by Tab, for its keys', () => {
        render(
          <Carousel
            aria-label='Herbs'
            index={0}
            onIndexChange={() => {}}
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
            onIndexChange={() => {}}
          >
            {pages}
          </Carousel>
        )

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByRole('group'))
        expect(screen.getByRole('group')).toHaveClass('custom')
        expect(screen.getByRole('group')).toHaveAttribute('id', 'herbs')
      })

      it('should hear no key once it has gone', () => {
        const onIndexChange = vi.fn()
        const { unmount } = render(
          <Carousel
            index={0}
            onIndexChange={onIndexChange}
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

        expect(onIndexChange).not.toHaveBeenCalled()
      })

      describe('LoopCarousel', () => {
        it('should have the first page after the last one, and the last before the first', () => {
          const onIndexChange = vi.fn()
          const { rerender } = render(
            <LoopCarousel
              style={style}
              index={2}
              onIndexChange={onIndexChange}
            >
              {pages}
            </LoopCarousel>
          )
          const getLeft = (element: Element) => element.getBoundingClientRect().left
          const getAside = (plant: string) => getLeft(screen.getByText(plant)) - getLeft(screen.getByRole('group'))

          expect(getAside('Thyme')).toBe(0)
          expect(getAside('Basil')).toBe(300)

          fireEvent.keyDown(screen.getByRole('group'), {
            key: 'ArrowRight'
          })

          expect(onIndexChange).toHaveBeenLastCalledWith(0)

          rerender(
            <LoopCarousel
              style={style}
              index={0}
              onIndexChange={onIndexChange}
            >
              {pages}
            </LoopCarousel>
          )

          expect(getAside('Basil')).toBe(0)
          expect(getAside('Thyme')).toBe(-300)

          fireEvent.keyDown(screen.getByRole('group'), {
            key: 'ArrowLeft'
          })

          expect(onIndexChange).toHaveBeenLastCalledWith(2)
        })

        it('should pass its props on', () => {
          const ref = vi.fn()

          render(
            <LoopCarousel
              ref={ref}
              className='custom'
              aria-label='Herbs'
              index={0}
              onIndexChange={() => {}}
            >
              {pages}
            </LoopCarousel>
          )

          expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByRole('group', {
            name: 'Herbs'
          }))
          expect(screen.getByRole('group')).toHaveClass('custom')
        })
      })
    })
  })
})
