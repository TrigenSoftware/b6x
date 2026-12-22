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
import { Carousel } from './Carousel.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('Carousel', () => {
      const plants = ['Basil', 'Mint', 'Thyme']

      it('should stand at the page of its index, and go to another one with it', () => {
        const onTurn = vi.fn()
        const $index = signal(2)

        render(Carousel({
          style: {
            inlineSize: '300px'
          },
          index: $index,
          onTurn
        })(
          ...plants.map(plant => p()(plant))
        ))

        expect(screen.getByRole('group').scrollLeft).toBe(600)

        $index(1)

        expect(screen.getByRole('group').scrollLeft).toBe(300)
        expect(onTurn).not.toHaveBeenCalled()
      })

      it('should tell of the page that a person turns it to', () => {
        const onTurn = vi.fn()

        render(Carousel({
          index: 1,
          onTurn
        })(
          ...plants.map(plant => p()(plant))
        ))
        fireEvent.keyDown(screen.getByRole('group'), {
          key: 'ArrowRight'
        })

        expect(onTurn).toHaveBeenCalledExactlyOnceWith(2)
      })

      it('should be reached by Tab, for its keys', () => {
        render(Carousel({
          'aria-label': 'Herbs',
          index: 0,
          onTurn() {}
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
          index: 0,
          onTurn() {}
        })(
          ...plants.map(plant => p()(plant))
        ))

        expect($carousel()).toBe(screen.getByRole('group'))
        expect($carousel()).toHaveClass('custom')
        expect($carousel()).toHaveAttribute('id', 'herbs')
      })

      it('should hear no key once it has gone', () => {
        const onTurn = vi.fn()
        const { unmount } = render(Carousel({
          index: 0,
          onTurn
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

        expect(onTurn).not.toHaveBeenCalled()
      })
    })
  })
})
