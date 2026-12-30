import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  component$,
  fragment
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import {
  Menu,
  MenuItem,
  MenuList,
  MenuTrigger
} from '../Menu/index.ts'
import {
  type ToolbarProps,
  Toolbar
} from './Toolbar.ts'

const Formatting = component$((props: ToolbarProps) => {
  const $edits = signal(1)

  return (
    fragment(
      Toolbar({
        ...props,
        'aria-label': 'Formatting'
      })(
        Menu()(
          MenuTrigger({
            as: Button
          })(
            'Style'
          ),
          MenuList()(
            MenuItem()('Heading')
          )
        ),
        Button({
          disabled: () => !$edits(),
          onClick() {
            $edits($edits() - 1)
          }
        })(
          'Undo'
        ),
        Button()('Bold')
      ),
      Button()('Save')
    )
  )
})

function getButton(name: string) {
  return screen.getByRole('button', {
    name
  })
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('Toolbar', () => {
      it('should be one stop of Tab', async () => {
        render(Formatting())
        await userEvent.tab()

        expect(getButton('Style')).toHaveFocus()

        await userEvent.tab()

        expect(getButton('Save')).toHaveFocus()
      })

      it('should go from tool to tool by the arrows, and come back to the last one', async () => {
        render(Formatting())
        await userEvent.tab()
        await userEvent.keyboard('{ArrowRight}')

        expect(getButton('Undo')).toHaveFocus()

        await userEvent.tab()
        await userEvent.tab({
          shift: true
        })

        expect(getButton('Undo')).toHaveFocus()
      })

      it('should come back to the tool that has taken focus by `autoFocus`', async () => {
        render(
          fragment(
            Toolbar({
              'aria-label': 'Formatting'
            })(
              Button()('Undo'),
              Button({
                autoFocus: true
              })(
                'Bold'
              )
            ),
            Button()('Save')
          )
        )
        await userEvent.tab()

        expect(getButton('Save')).toHaveFocus()

        await userEvent.tab({
          shift: true
        })

        expect(getButton('Bold')).toHaveFocus()
      })

      it('should hand focus on as a tool is disabled by its own press', async () => {
        render(Formatting())
        getButton('Undo').focus()
        await userEvent.keyboard('{Enter}')

        expect(getButton('Undo')).toBeDisabled()
        expect(getButton('Bold')).toHaveFocus()
      })

      it('should leave the keys of a menu in it to the menu', async () => {
        render(Formatting())
        getButton('Style').focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(screen.getByRole('menuitem')).toHaveFocus()

        await userEvent.keyboard('{End}')

        expect(screen.getByRole('menuitem')).toHaveFocus()
      })

      it('should call the handler of the consumer first, which stops the key', async () => {
        const onKeyDown = vi.fn()

        render(Formatting({
          onKeyDown
        }))
        getButton('Undo').focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(onKeyDown).toHaveBeenCalledOnce()
        expect(getButton('Bold')).toHaveFocus()

        onKeyDown.mockImplementation(event => event.preventDefault())
        await userEvent.keyboard('{ArrowLeft}')

        expect(getButton('Bold')).toHaveFocus()
      })

      it('should give its element to `ref`', () => {
        const ref = vi.fn()

        render(Formatting({
          ref
        }))

        expect(ref).toHaveBeenCalledExactlyOnceWith(screen.getByRole('toolbar', {
          name: 'Formatting'
        }))
      })

      it('should take neither `role` nor `tabIndex`', () => {
        expectTypeOf<ToolbarProps>().not.toHaveProperty('role')
        expectTypeOf<ToolbarProps>().not.toHaveProperty('tabIndex')
      })
    })
  })
})
