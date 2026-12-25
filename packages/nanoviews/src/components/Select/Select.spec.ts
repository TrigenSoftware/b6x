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
import { signal } from 'nanoviews/store'
import {
  component$,
  form,
  fragment,
  label,
  option
} from 'nanoviews'
import {
  type SelectProps,
  Select
} from './Select.ts'

const Sort = component$((props: SelectProps) => (
  fragment(
    label({
      for: 'sort'
    })(
      'Sort by'
    ),
    Select({
      id: 'sort',
      ...props
    })(
      option({
        value: 'new'
      })(
        'Newest'
      ),
      option({
        value: 'old'
      })(
        'Oldest'
      ),
      option({
        value: 'name'
      })(
        'Name'
      )
    )
  )
))

function getSelect() {
  return screen.getByRole('combobox', {
    name: 'Sort by'
  })
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('Select', () => {
      it('should render a select with its option chosen', async () => {
        render(Sort({
          defaultValue: 'old'
        }))

        await expect.poll(getSelect).toHaveValue('old')
      })

      it('should take no attribute that makes it a list of many', () => {
        expectTypeOf<SelectProps>().not.toHaveProperty('multiple')
        expectTypeOf<SelectProps>().not.toHaveProperty('size')
        expectTypeOf<string[]>().not.toExtend<SelectProps['value']>()
        expectTypeOf<string[]>().not.toExtend<SelectProps['defaultValue']>()
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(Sort({
          class: 'custom',
          busy: true
        }))

        expect(getComputedStyle(getSelect()).cursor).toBe('help')

        style.remove()
      })

      it('should open by a press', async () => {
        render(Sort())

        await userEvent.click(getSelect())

        expect(getSelect().matches(':open')).toBe(true)
      })

      it('should open by a press on its label', async () => {
        render(Sort())
        await userEvent.click(screen.getByText('Sort by'))

        expect(getSelect().matches(':open')).toBe(true)
      })

      it('should call the handlers when not busy', async () => {
        const $value = signal('new')
        const onMouseDownCapture = vi.fn()
        const onClickCapture = vi.fn()
        const onKeyDownCapture = vi.fn()
        const onInputCapture = vi.fn()
        const onChangeCapture = vi.fn()

        render(Sort({
          value: $value,
          onMouseDownCapture,
          onClickCapture,
          onKeyDownCapture,
          onInputCapture,
          onChangeCapture
        }))
        getSelect().focus()
        await userEvent.keyboard('{ArrowDown}')

        expect($value()).toBe('old')
        expect(onKeyDownCapture).toHaveBeenCalledOnce()
        expect(onInputCapture).toHaveBeenCalledOnce()
        expect(onChangeCapture).toHaveBeenCalledOnce()

        await userEvent.click(getSelect())

        expect(onMouseDownCapture).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const $busy = signal(false)

          render(Sort({
            busy: $busy
          }))
          getSelect().focus()

          expect(getSelect()).not.toHaveAttribute('aria-disabled')

          $busy(true)

          expect(getSelect()).toHaveAttribute('aria-disabled', 'true')
          expect(getSelect()).toBeEnabled()
          expect(getSelect()).toHaveFocus()
        })

        it('should refuse a press and a press on its label', async () => {
          const onMouseDown = vi.fn()
          const onClick = vi.fn()

          render(Sort({
            busy: true,
            onMouseDown,
            onClick
          }))
          await userEvent.click(getSelect(), {
            force: true
          })

          expect(getSelect().matches(':open')).toBe(false)

          await userEvent.click(screen.getByText('Sort by'), {
            force: true
          })

          expect(getSelect().matches(':open')).toBe(false)
          expect(onMouseDown).not.toHaveBeenCalled()
          expect(onClick).not.toHaveBeenCalled()
        })

        it('should refuse the keys that change it or open its list', async () => {
          const onKeyDown = vi.fn()

          render(Sort({
            value: signal('old'),
            busy: true,
            onKeyDown
          }))
          getSelect().focus()
          await userEvent.keyboard('{ArrowDown}{Home}n{Enter} {Alt>}{ArrowDown}')

          expect(getSelect()).toHaveValue('old')
          expect(getSelect().matches(':open')).toBe(false)
          expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
            key: 'Alt'
          }))
        })

        it('should let focus go by Tab', async () => {
          render(Sort({
            busy: true
          }))
          getSelect().focus()
          await userEvent.keyboard('{Tab}')

          expect(getSelect()).not.toHaveFocus()
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(() => (
            form({
              onInput,
              onChange
            })(
              Sort({
                busy: true,
                onInput,
                onChange
              })
            )
          ))
          fireEvent.input(getSelect(), {
            target: {
              value: 'name'
            }
          })
          fireEvent.change(getSelect())

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a select bound to a signal back', () => {
          const $value = signal('old')
          const $busy = signal(true)

          render(Sort({
            value: $value,
            busy: $busy
          }))
          fireEvent.change(getSelect(), {
            target: {
              value: 'name'
            }
          })

          expect(getSelect()).toHaveValue('old')
          expect($value()).toBe('old')

          $busy(false)
          fireEvent.change(getSelect(), {
            target: {
              value: 'name'
            }
          })

          expect(getSelect()).toHaveValue('name')
          expect($value()).toBe('name')
        })

        it('should go back to the first option when the signal holds none', () => {
          render(Sort({
            value: signal<string | undefined>(undefined),
            busy: true
          }))

          expect(getSelect()).toHaveValue('new')

          fireEvent.change(getSelect(), {
            target: {
              value: 'name'
            }
          })

          expect(getSelect()).toHaveValue('new')
        })

        it('should not be busy when disabled', () => {
          render(Sort({
            busy: true,
            disabled: true
          }))

          expect(getSelect()).toBeDisabled()
          expect(getSelect()).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
