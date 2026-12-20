import { useState } from 'react'
import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  fireEvent,
  render,
  screen
} from '@testing-library/react'
import {
  type RadioProps,
  Radio
} from './Radio.tsx'

const sizes = ['S', 'M', 'L']

function Sizes({
  busy,
  onChange
}: {
  busy?: boolean
  onChange?(size: string): void
}) {
  const [value, setValue] = useState('S')

  return sizes.map(size => (
    <label key={size}>
      <Radio
        name='size'
        value={size}
        checked={size === value}
        busy={busy}
        onChange={() => {
          setValue(size)
          onChange?.(size)
        }}
      />
      {size}
    </label>
  ))
}

function getRadio(name: string) {
  return screen.getByRole('radio', {
    name
  })
}

describe('react', () => {
  describe('components', () => {
    describe('Radio', () => {
      it('should render a radio', () => {
        render(
          <Radio
            aria-label='S'
            defaultChecked
          />
        )

        expect(getRadio('S')).toBeChecked()
      })

      it('should take no attribute that does nothing on a radio', () => {
        expectTypeOf<RadioProps>().not.toHaveProperty('type')
        expectTypeOf<RadioProps>().not.toHaveProperty('readOnly')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(
          <Radio
            className='custom'
            aria-label='S'
          />
        )

        expect(getComputedStyle(getRadio('S'))).toMatchObject({
          cursor: 'help',
          flexShrink: '0'
        })

        style.remove()
      })

      it('should call the handlers when not busy', () => {
        const onChange = vi.fn()
        const onClickCapture = vi.fn()

        render(
          <Radio
            aria-label='S'
            onChange={onChange}
            onClickCapture={onClickCapture}
          />
        )
        fireEvent.click(getRadio('S'))

        expect(getRadio('S')).toBeChecked()
        expect(onChange).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      it('should be chosen by an arrow key', async () => {
        const onChange = vi.fn()

        render(
          <Sizes onChange={onChange}/>
        )
        getRadio('S').focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(getRadio('M')).toBeChecked()
        expect(getRadio('M')).toHaveFocus()
        expect(onChange).toHaveBeenCalledExactlyOnceWith('M')
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <Sizes/>
          )
          const radio = getRadio('S')

          radio.focus()
          rerender(
            <Sizes busy/>
          )

          expect(radio).toHaveAttribute('aria-disabled', 'true')
          expect(radio).toBeEnabled()
          expect(radio).toHaveFocus()
        })

        it('should refuse a click and a click on its label', async () => {
          const onChange = vi.fn()

          render(
            <Sizes
              busy
              onChange={onChange}
            />
          )
          await userEvent.click(getRadio('M'), {
            force: true
          })

          expect(getRadio('S')).toBeChecked()

          await userEvent.click(screen.getByText('L'), {
            force: true
          })

          expect(getRadio('S')).toBeChecked()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should move focus by an arrow key and keep the choice', async () => {
          const onChange = vi.fn()

          render(
            <Sizes
              busy
              onChange={onChange}
            />
          )
          getRadio('S').focus()
          await userEvent.keyboard('{ArrowDown}')

          expect(getRadio('M')).toHaveFocus()
          expect(getRadio('S')).toBeChecked()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should not be busy when disabled', () => {
          render(
            <Radio
              aria-label='S'
              busy
              disabled
            />
          )

          expect(getRadio('S')).toBeDisabled()
          expect(getRadio('S')).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
