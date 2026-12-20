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
} from '@nanoviews/testing-library'
import {
  type Accessor,
  signal
} from 'nanoviews/store'
import {
  component$,
  fragment,
  label
} from 'nanoviews'
import {
  type RadioProps,
  Radio
} from './Radio.ts'

const sizes = ['S', 'M', 'L']
const Sizes = component$(({
  $busy,
  onChange
}: {
  $busy?: Accessor<boolean>
  onChange?(size: string): void
}) => {
  const $value = signal('S')

  return fragment(
    ...sizes.map(size => (
      label()(
        Radio({
          name: 'size',
          value: size,
          checked: () => $value() === size,
          busy: $busy,
          onChange() {
            $value(size)
            onChange?.(size)
          }
        }),
        size
      )
    ))
  )
})

function getRadio(name: string) {
  return screen.getByRole('radio', {
    name
  })
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('Radio', () => {
      it('should render a radio', () => {
        render(Radio({
          'aria-label': 'S',
          defaultChecked: true
        }))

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
        render(Radio({
          class: 'custom',
          'aria-label': 'S'
        }))

        expect(getComputedStyle(getRadio('S'))).toMatchObject({
          cursor: 'help',
          flexShrink: '0'
        })

        style.remove()
      })

      it('should call the handlers when not busy', () => {
        const onChange = vi.fn()
        const onClickCapture = vi.fn()

        render(Radio({
          'aria-label': 'S',
          onChange,
          onClickCapture
        }))
        fireEvent.click(getRadio('S'))

        expect(getRadio('S')).toBeChecked()
        expect(onChange).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      it('should be chosen by an arrow key', async () => {
        const onChange = vi.fn()

        render(Sizes({
          onChange
        }))
        getRadio('S').focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(getRadio('M')).toBeChecked()
        expect(getRadio('M')).toHaveFocus()
        expect(onChange).toHaveBeenCalledExactlyOnceWith('M')
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(Sizes({
            $busy
          }))

          const radio = getRadio('S')

          radio.focus()
          $busy(true)

          expect(radio).toHaveAttribute('aria-disabled', 'true')
          expect(radio).toBeEnabled()
          expect(radio).toHaveFocus()
        })

        it('should refuse a click and a click on its label', async () => {
          const onChange = vi.fn()

          render(Sizes({
            $busy: signal(true),
            onChange
          }))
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

          render(Sizes({
            $busy: signal(true),
            onChange
          }))
          getRadio('S').focus()
          await userEvent.keyboard('{ArrowDown}')

          expect(getRadio('M')).toHaveFocus()
          expect(getRadio('S')).toBeChecked()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should not be busy when disabled', () => {
          render(Radio({
            'aria-label': 'S',
            busy: true,
            disabled: true
          }))

          expect(getRadio('S')).toBeDisabled()
          expect(getRadio('S')).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
