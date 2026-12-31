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
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import { p } from 'nanoviews'
import {
  Carousel,
  LoopCarousel
} from './Carousel.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Carousel', () => {
      const plants = ['Basil', 'Mint', 'Thyme']

      it('should stand at the page of its index, and go to another one with it', () => {
        const onIndexChange = vi.fn()
        const $index = signal(2)

        render(Carousel({
          style: {
            inlineSize: '300px'
          },
          index: $index,
          onIndexChange
        })(
          ...plants.map(plant => p()(plant))
        ))

        expect(screen.getByRole('group').scrollLeft).toBe(600)

        $index(1)

        expect(screen.getByRole('group').scrollLeft).toBe(300)
        expect(onIndexChange).not.toHaveBeenCalled()
      })

      it('should tell of the page that a person turns it to', () => {
        const onIndexChange = vi.fn()

        render(Carousel({
          index: 1,
          onIndexChange
        })(
          ...plants.map(plant => p()(plant))
        ))
        fireEvent.keyDown(screen.getByRole('group'), {
          key: 'ArrowRight'
        })

        expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(2)
      })

      it('should write that page to a signal by itself', () => {
        const $index = signal(1)

        render(Carousel({
          style: {
            inlineSize: '300px'
          },
          index: $index
        })(
          ...plants.map(plant => p()(plant))
        ))
        fireEvent.keyDown(screen.getByRole('group'), {
          key: 'ArrowRight'
        })

        expect($index()).toBe(2)
        expect(screen.getByRole('group').scrollLeft).toBe(600)
      })

      it('should be reached by Tab, for its keys', () => {
        render(Carousel({
          'aria-label': 'Herbs',
          index: 0
        })(
          ...plants.map(plant => p()(plant))
        ))

        expect(screen.getByRole('group', {
          name: 'Herbs'
        })).toHaveAttribute('tabindex', '0')
      })

      it('should pass its props on', () => {
        const $carousel = signal<HTMLDivElement | null>(null)

        render(Carousel({
          class: 'custom',
          ref: $carousel,
          id: 'herbs',
          index: 0
        })(
          ...plants.map(plant => p()(plant))
        ))

        expect($carousel()).toBe(screen.getByRole('group'))
        expect($carousel()).toHaveClass('custom')
        expect($carousel()).toHaveAttribute('id', 'herbs')
      })

      it('should hear no key once it has gone', () => {
        const onIndexChange = vi.fn()
        const { unmount } = render(Carousel({
          index: 0,
          onIndexChange
        })(
          ...plants.map(plant => p()(plant))
        ))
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
          const $index = signal(2)

          render(LoopCarousel({
            style: {
              inlineSize: '300px'
            },
            index: $index
          })(
            ...plants.map(plant => p()(plant))
          ))

          const getLeft = (element: Element) => element.getBoundingClientRect().left
          const getAside = (plant: string) => getLeft(screen.getByText(plant)) - getLeft(screen.getByRole('group'))

          expect(getAside('Thyme')).toBe(0)
          expect(getAside('Basil')).toBe(300)

          fireEvent.keyDown(screen.getByRole('group'), {
            key: 'ArrowRight'
          })

          expect($index()).toBe(0)
          expect(getAside('Basil')).toBe(0)
          expect(getAside('Thyme')).toBe(-300)

          fireEvent.keyDown(screen.getByRole('group'), {
            key: 'ArrowLeft'
          })

          expect($index()).toBe(2)
        })

        it('should pass its props on', () => {
          const $carousel = signal<HTMLDivElement | null>(null)

          render(LoopCarousel({
            class: 'custom',
            ref: $carousel,
            'aria-label': 'Herbs',
            index: 0
          })(
            ...plants.map(plant => p()(plant))
          ))

          expect($carousel()).toBe(screen.getByRole('group', {
            name: 'Herbs'
          }))
          expect($carousel()).toHaveClass('custom')
        })
      })
    })
  })
})
