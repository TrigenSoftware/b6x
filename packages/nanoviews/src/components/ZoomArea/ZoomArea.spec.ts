import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  fireEvent,
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  fragment,
  p
} from 'nanoviews'
import { pressTwice } from '../../shared/touch.mock.ts'
import { Button } from '../Button/index.ts'
import { ZoomArea } from './ZoomArea.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('ZoomArea', () => {
      const style = {
        blockSize: '200px'
      }

      it('should zoom its picture at a double press, and say so', () => {
        render(ZoomArea({
          style,
          'aria-label': 'Photo'
        })(
          p()('Basil')
        ))

        const area = screen.getByLabelText('Photo')
        const { width } = screen.getByText('Basil').getBoundingClientRect()

        expect(area).not.toHaveAttribute('data-zoomed')

        pressTwice(screen.getByText('Basil'))

        expect(area).toHaveAttribute('data-zoomed')
        expect(screen.getByText('Basil').getBoundingClientRect().width).toBeCloseTo(width * 2.5, 1)
      })

      it('should zoom it within the limits of its owner, and take others as they come', () => {
        const $minZoom = signal(1)
        const $maxZoom = signal(2)
        const $doublePressZoom = signal<number | undefined>()

        render(ZoomArea({
          style,
          minZoom: $minZoom,
          maxZoom: $maxZoom,
          doublePressZoom: $doublePressZoom
        })(
          p()('Basil')
        ))

        const picture = screen.getByText('Basil')
        const { width } = picture.getBoundingClientRect()

        pressTwice(picture)

        expect(picture.getBoundingClientRect().width).toBeCloseTo(width * 2, 1)

        $minZoom(0.5)
        $maxZoom(4)
        $doublePressZoom(0.1)

        expect(picture.getBoundingClientRect().width).toBeCloseTo(width * 2, 1)

        pressTwice(picture)
        pressTwice(picture)

        expect(picture.getBoundingClientRect().width).toBeCloseTo(width / 2, 1)
      })

      it('should be no stop of Tab as it scrolls', async () => {
        render(
          fragment(
            Button()('Previous'),
            ZoomArea({
              style
            })(
              p({
                style
              })(
                'Basil'
              )
            ),
            Button()('Next')
          )
        )
        await userEvent.dblClick(screen.getByText('Basil'))

        expect(screen.getByText('Basil').parentElement).toHaveAttribute('data-zoomed')

        screen.getByText('Previous').focus()
        await userEvent.tab()

        expect(screen.getByText('Next')).toHaveFocus()
      })

      it('should be a stop of Tab when asked', async () => {
        render(ZoomArea({
          style,
          tabIndex: 0
        })(
          p()('Basil')
        ))
        await userEvent.tab()

        expect(screen.getByText('Basil').parentElement).toHaveFocus()
      })

      it('should take focus by a press, and keep it with its keys as it is whole again', async () => {
        render(ZoomArea({
          style
        })(
          p()('Basil')
        ))

        const area = screen.getByText('Basil').parentElement

        await userEvent.dblClick(screen.getByText('Basil'))
        await userEvent.keyboard('--')

        expect(area).not.toHaveAttribute('data-zoomed')

        await userEvent.keyboard('+')

        expect(area).toHaveFocus()
        expect(area).toHaveAttribute('data-zoomed')
      })

      it('should pass its props on', () => {
        const $area = signal<HTMLDivElement | null>(null)
        const onClick = vi.fn()

        render(ZoomArea({
          class: 'custom',
          ref: $area,
          id: 'photo',
          onClick
        })(
          p()('Basil')
        ))
        fireEvent.click($area()!)

        expect($area()).toBe(screen.getByText('Basil').parentElement)
        expect($area()).toHaveClass('custom')
        expect($area()).toHaveAttribute('id', 'photo')
        expect(onClick).toHaveBeenCalledOnce()
      })

      it('should hear no press once it has gone', () => {
        const { unmount } = render(ZoomArea({
          style
        })(
          p()('Basil')
        ))
        const picture = screen.getByText('Basil')
        const area = picture.parentElement!

        unmount()
        document.body.append(area)
        pressTwice(picture)
        area.remove()

        expect(area).not.toHaveAttribute('data-zoomed')
      })
    })
  })
})
