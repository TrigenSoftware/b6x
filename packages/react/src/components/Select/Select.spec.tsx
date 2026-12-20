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
  type SelectProps,
  Select
} from './Select.tsx'

function Sort(props: SelectProps) {
  return (
    <>
      <label htmlFor='sort'>Sort by</label>
      <Select
        id='sort'
        {...props}
      >
        <option value='new'>Newest</option>
        <option value='old'>Oldest</option>
        <option value='name'>Name</option>
      </Select>
    </>
  )
}

function getSelect() {
  return screen.getByRole('combobox', {
    name: 'Sort by'
  })
}

describe('react', () => {
  describe('components', () => {
    describe('Select', () => {
      it('should render a select with its option chosen', () => {
        render(
          <Sort defaultValue='old'/>
        )

        expect(getSelect()).toHaveValue('old')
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
        render(
          <Sort
            className='custom'
            busy
          />
        )

        expect(getComputedStyle(getSelect()).cursor).toBe('help')

        style.remove()
      })

      it('should open by a press', async () => {
        render(
          <Sort/>
        )

        await userEvent.click(getSelect())

        expect(getSelect().matches(':open')).toBe(true)
      })

      it('should open by a press on its label', async () => {
        render(
          <Sort/>
        )
        await userEvent.click(screen.getByText('Sort by'))

        expect(getSelect().matches(':open')).toBe(true)
      })

      it('should call the handlers when not busy', async () => {
        const onMouseDownCapture = vi.fn()
        const onClickCapture = vi.fn()
        const onKeyDownCapture = vi.fn()
        const onInput = vi.fn()
        const onChange = vi.fn()

        render(
          <Sort
            onMouseDownCapture={onMouseDownCapture}
            onClickCapture={onClickCapture}
            onKeyDownCapture={onKeyDownCapture}
            onInput={onInput}
            onChange={onChange}
          />
        )
        getSelect().focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(getSelect()).toHaveValue('old')
        expect(onKeyDownCapture).toHaveBeenCalledOnce()
        expect(onInput).toHaveBeenCalledOnce()
        expect(onChange).toHaveBeenCalledOnce()

        await userEvent.click(getSelect())

        expect(onMouseDownCapture).toHaveBeenCalledOnce()
        expect(onClickCapture).toHaveBeenCalledOnce()
      })

      describe('busy', () => {
        it('should be announced as unavailable and keep focus', () => {
          const { rerender } = render(
            <Sort/>
          )

          getSelect().focus()
          rerender(
            <Sort busy/>
          )

          expect(getSelect()).toHaveAttribute('aria-disabled', 'true')
          expect(getSelect()).toBeEnabled()
          expect(getSelect()).toHaveFocus()
        })

        it('should refuse a press and a press on its label', async () => {
          const onMouseDown = vi.fn()
          const onClick = vi.fn()

          render(
            <Sort
              busy
              onMouseDown={onMouseDown}
              onClick={onClick}
            />
          )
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

          render(
            <Sort
              defaultValue='old'
              busy
              onKeyDown={onKeyDown}
            />
          )
          getSelect().focus()
          await userEvent.keyboard('{ArrowDown}{Home}n{Enter} {Alt>}{ArrowDown}')

          expect(getSelect()).toHaveValue('old')
          expect(getSelect().matches(':open')).toBe(false)
          expect(onKeyDown).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
            key: 'Alt'
          }))
        })

        it('should let focus go by Tab', async () => {
          render(
            <Sort busy/>
          )
          getSelect().focus()
          await userEvent.keyboard('{Tab}')

          expect(getSelect()).not.toHaveFocus()
        })

        it('should let no handler hear of a value the browser writes', () => {
          const onInput = vi.fn()
          const onChange = vi.fn()

          render(
            <form
              onInput={onInput}
              onChange={onChange}
            >
              <Sort
                busy
                onInput={onInput}
                onChange={onChange}
              />
            </form>
          )
          fireEvent.input(getSelect(), {
            target: {
              value: 'name'
            }
          })
          fireEvent.change(getSelect())

          expect(onInput).not.toHaveBeenCalled()
          expect(onChange).not.toHaveBeenCalled()
        })

        it('should put the value of a controlled select back', () => {
          const Controlled = ({ busy }: { busy: boolean }) => {
            const [value, setValue] = useState('old')

            return (
              <Sort
                value={value}
                busy={busy}
                onChange={event => setValue(event.target.value)}
              />
            )
          }
          const { rerender } = render(
            <Controlled busy/>
          )

          fireEvent.change(getSelect(), {
            target: {
              value: 'name'
            }
          })

          expect(getSelect()).toHaveValue('old')

          rerender(
            <Controlled busy={false}/>
          )
          fireEvent.change(getSelect(), {
            target: {
              value: 'name'
            }
          })

          expect(getSelect()).toHaveValue('name')
        })

        it('should not be busy when disabled', () => {
          render(
            <Sort
              busy
              disabled
            />
          )

          expect(getSelect()).toBeDisabled()
          expect(getSelect()).not.toHaveAttribute('aria-disabled')
        })
      })
    })
  })
})
