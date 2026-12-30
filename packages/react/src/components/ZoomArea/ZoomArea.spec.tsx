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
} from '@testing-library/react'
import { pressTwice } from '../../shared/touch.mock.ts'
import { Button } from '../Button/index.ts'
import { ZoomArea } from './ZoomArea.tsx'

describe('react', () => {
  describe('components', () => {
    describe('ZoomArea', () => {
      const style = {
        blockSize: 200
      }

      it('should zoom its picture at a double press, and say so', () => {
        render(
          <ZoomArea
            style={style}
            aria-label='Photo'
          >
            <p>Basil</p>
          </ZoomArea>
        )

        const area = screen.getByLabelText('Photo')
        const { width } = screen.getByText('Basil').getBoundingClientRect()

        expect(area).not.toHaveAttribute('data-zoomed')

        pressTwice(screen.getByText('Basil'))

        expect(area).toHaveAttribute('data-zoomed')
        expect(screen.getByText('Basil').getBoundingClientRect().width).toBeCloseTo(width * 2.5, 1)
      })

      it('should zoom it within the limits of its owner, and take others as they come', () => {
        const { rerender } = render(
          <ZoomArea
            style={style}
            maxZoom={2}
          >
            <p>Basil</p>
          </ZoomArea>
        )
        const picture = screen.getByText('Basil')
        const { width } = picture.getBoundingClientRect()

        pressTwice(picture)

        expect(picture.getBoundingClientRect().width).toBeCloseTo(width * 2, 1)

        rerender(
          <ZoomArea
            style={style}
            minZoom={0.5}
            doublePressZoom={0.1}
          >
            <p>Basil</p>
          </ZoomArea>
        )

        expect(picture.getBoundingClientRect().width).toBeCloseTo(width * 2, 1)

        pressTwice(picture)
        pressTwice(picture)

        expect(picture.getBoundingClientRect().width).toBeCloseTo(width / 2, 1)
      })

      it('should stay zoomed as it is rendered again', () => {
        const { rerender } = render(
          <ZoomArea
            className='first'
            style={style}
          >
            <p>Basil</p>
          </ZoomArea>
        )

        pressTwice(screen.getByText('Basil'))
        rerender(
          <ZoomArea
            className='last'
            style={style}
          >
            <p>Basil</p>
          </ZoomArea>
        )

        expect(screen.getByText('Basil').parentElement).toHaveClass('last')
        expect(screen.getByText('Basil').parentElement).toHaveAttribute('data-zoomed')
      })

      it('should be no stop of Tab as it scrolls', async () => {
        render(
          <>
            <Button>Previous</Button>
            <ZoomArea style={style}>
              <p style={style}>Basil</p>
            </ZoomArea>
            <Button>Next</Button>
          </>
        )
        await userEvent.dblClick(screen.getByText('Basil'))

        expect(screen.getByText('Basil').parentElement).toHaveAttribute('data-zoomed')

        screen.getByText('Previous').focus()
        await userEvent.tab()

        expect(screen.getByText('Next')).toHaveFocus()
      })

      it('should be a stop of Tab when asked', async () => {
        render(
          <ZoomArea
            style={style}
            tabIndex={0}
          >
            <p>Basil</p>
          </ZoomArea>
        )
        await userEvent.tab()

        expect(screen.getByText('Basil').parentElement).toHaveFocus()
      })

      it('should take focus by a press, and keep it with its keys as it is whole again', async () => {
        render(
          <ZoomArea style={style}>
            <p>Basil</p>
          </ZoomArea>
        )

        const area = screen.getByText('Basil').parentElement

        await userEvent.dblClick(screen.getByText('Basil'))
        await userEvent.keyboard('--')

        expect(area).not.toHaveAttribute('data-zoomed')

        await userEvent.keyboard('+')

        expect(area).toHaveFocus()
        expect(area).toHaveAttribute('data-zoomed')
      })

      it('should pass its props on', () => {
        const ref = vi.fn()
        const onClick = vi.fn()

        render(
          <ZoomArea
            ref={ref}
            className='custom'
            id='photo'
            onClick={onClick}
          >
            <p>Basil</p>
          </ZoomArea>
        )

        const area = screen.getByText('Basil').parentElement!

        fireEvent.click(area)

        expect(ref).toHaveBeenCalledExactlyOnceWith(area)
        expect(area).toHaveClass('custom')
        expect(area).toHaveAttribute('id', 'photo')
        expect(onClick).toHaveBeenCalledOnce()
      })

      it('should hear no press once it has gone', () => {
        const { unmount } = render(
          <ZoomArea style={style}>
            <p>Basil</p>
          </ZoomArea>
        )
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
