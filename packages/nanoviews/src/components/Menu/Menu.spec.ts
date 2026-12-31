import {
  afterEach,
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
  screen,
  waitFor
} from '@nanoviews/testing-library'
import {
  type Signalish,
  signal
} from 'nanoviews/store'
import {
  a,
  button,
  component$,
  fragment,
  hr,
  p,
  style,
  if_,
  show_,
  swap_
} from 'nanoviews'
// Before the button, so that its styles load after those of an item, which are to win all the same
import {
  type MenuItemProps,
  type MenuListProps,
  type MenuProps,
  Menu,
  MenuItem,
  MenuList,
  MenuTrigger
} from './Menu.ts'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'

const TRANSITION = `
  .fading {
    transition: opacity 100ms;
  }

  .fading[data-hiding] {
    opacity: 0;
  }
`

interface ActionsProps extends MenuListProps {
  busy?: Signalish<boolean>
}

const Actions = component$(({
  busy,
  ...props
}: ActionsProps) => (
  Menu()(
    MenuTrigger({
      as: Button,
      busy
    })(
      'Basil'
    ),
    MenuList(props)(
      MenuItem()('Water'),
      MenuItem({
        disabled: true
      })(
        'Move'
      ),
      MenuItem()('Delete')
    )
  )
))
const Owned = component$((props: MenuProps) => (
  Menu(props)(
    MenuTrigger({
      as: Button
    })(
      'Basil'
    ),
    MenuList()(
      MenuItem()('Water'),
      MenuItem()('Delete')
    )
  )
))

function getButton() {
  return screen.getByText('Basil')
}

function getMenu() {
  return screen.getByRole('menu', {
    hidden: true
  })
}

function getItem(name: string) {
  return screen.getByText(name)
}

function isOpen() {
  return getMenu().matches(':popover-open')
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('Menu', () => {
      afterEach(() => {
        history.replaceState(null, '', ' ')
      })

      it('should join the button and the list', () => {
        render(Actions())

        expect(getButton()).toHaveAttribute('aria-haspopup', 'menu')
        expect(getButton()).toHaveAttribute('aria-controls', getMenu().id)
        expect(getMenu()).toHaveAttribute('aria-labelledby', getButton().id)
        expect(getMenu()).toHaveTextContent('')
      })

      it('should derive the ids from the one given', () => {
        render(() => (
          Menu({
            id: 'basil'
          })(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()
          )
        ))

        expect(getButton()).toHaveAttribute('id', 'basil')
        expect(getMenu()).toHaveAttribute('id', 'basil-menu')
      })

      it('should open with a press on its first item, and close with another', async () => {
        render(Actions())

        expect(getButton()).toHaveAttribute('aria-expanded', 'false')

        await userEvent.click(getButton())

        expect(getButton()).toHaveAttribute('aria-expanded', 'true')
        expect(isOpen()).toBe(true)
        expect(getItem('Water')).toHaveFocus()

        await userEvent.click(getButton())

        expect(getButton()).toHaveAttribute('aria-expanded', 'false')
        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveFocus()
      })

      it('should open by the arrows', async () => {
        render(Actions())
        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')

        expect(getItem('Delete')).toHaveFocus()

        await userEvent.keyboard('{Escape}{ArrowDown}')

        expect(getItem('Water')).toHaveFocus()
      })

      it('should stay closed while its button is busy', async () => {
        render(Actions({
          busy: true
        }))
        getButton().focus()
        await userEvent.keyboard('{ArrowDown}{Enter}')

        expect(isOpen()).toBe(false)
      })

      it('should stay closed when its button prevents that', async () => {
        render(() => (
          Menu()(
            MenuTrigger({
              as: Button,
              onClick: event => event.preventDefault()
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem()('Water')
            )
          )
        ))
        await userEvent.click(getButton())

        expect(isOpen()).toBe(false)
      })

      it('should leave alone the keys that are prevented', async () => {
        render(() => (
          Menu()(
            MenuTrigger({
              as: Button,
              onKeyDown: event => event.preventDefault()
            })(
              'Basil'
            ),
            MenuList({
              onKeyDown: event => event.preventDefault()
            })(
              MenuItem()('Water'),
              MenuItem()('Share')
            )
          )
        ))
        getButton().focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(isOpen()).toBe(false)

        await userEvent.click(getButton())
        await userEvent.keyboard('{End}{Tab}')

        expect(isOpen()).toBe(true)
        expect(getItem('Water')).toHaveFocus()
      })

      it('should open on the chosen one of choices alone', async () => {
        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem({
                role: 'menuitemradio',
                'aria-checked': false
              })(
                'Can edit'
              ),
              MenuItem({
                role: 'menuitemradio',
                'aria-checked': true
              })(
                'Can view'
              )
            )
          )
        ))
        await userEvent.click(getButton())

        expect(getItem('Can view')).toHaveFocus()
      })

      it('should go through its items by the arrows, and keep them out of the way of Tab', async () => {
        const onKeyDown = vi.fn()

        render(Actions({
          onKeyDown
        }))
        await userEvent.click(getButton())
        await userEvent.keyboard('{ArrowDown}')

        expect(getItem('Delete')).toHaveFocus()
        expect(getItem('Delete')).toHaveAttribute('tabindex', '-1')
        expect(onKeyDown).toHaveBeenCalledOnce()
      })

      it('should close as an item is chosen, with focus back on its button', async () => {
        const onClick = vi.fn()

        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem({
                onClick
              })(
                'Water'
              )
            )
          )
        ))
        await userEvent.click(getButton())
        await userEvent.click(getItem('Water'))

        expect(onClick).toHaveBeenCalledOnce()
        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveFocus()
      })

      it('should give focus back to its button when the item goes with its press', async () => {
        const $archived = signal(false)

        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              if_(() => !$archived())(
                () => (
                  MenuItem({
                    onClick() {
                      $archived(true)
                    }
                  })(
                    'Archive'
                  )
                )
              ),
              MenuItem()('Delete')
            )
          )
        ))
        await userEvent.click(getButton())
        await userEvent.click(getItem('Archive'))

        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveFocus()
      })

      it('should stay open when the item prevents that', async () => {
        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem({
                role: 'menuitemcheckbox',
                'aria-checked': true,
                onClick(event) {
                  event.preventDefault()
                }
              })(
                'Herbs'
              )
            )
          )
        ))
        await userEvent.click(getButton())
        await userEvent.click(getItem('Herbs'))

        expect(isOpen()).toBe(true)
      })

      it('should stay open as a busy item is pressed', async () => {
        const onClick = vi.fn()

        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem({
                busy: true,
                onClick
              })(
                'Water'
              )
            )
          )
        ))
        await userEvent.click(getButton())
        await userEvent.click(getItem('Water'), {
          force: true
        })

        expect(isOpen()).toBe(true)
        expect(onClick).not.toHaveBeenCalled()
      })

      it('should take a link as an item', async () => {
        const onClick = vi.fn()

        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem({
                as: a,
                href: '#basil',
                onClick(event) {
                  onClick(event.target.hash)
                }
              })(
                'Open'
              )
            )
          )
        ))
        await userEvent.click(getButton())
        await userEvent.click(getItem('Open'))

        expect(onClick).toHaveBeenCalledWith('#basil')
        expect(location.hash).toBe('#basil')
        expect(isOpen()).toBe(false)
      })

      it('should close by Escape, and by a press outside', async () => {
        const onClose = vi.fn()

        render(() => (
          fragment(
            Actions({
              onClose
            }),
            p({
              style: {
                marginTop: '200px'
              }
            })(
              'Garden'
            )
          )
        ))
        await userEvent.click(getButton())
        await userEvent.keyboard('{Escape}')

        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveFocus()

        await userEvent.click(getButton())
        await userEvent.click(screen.getByText('Garden'))

        expect(isOpen()).toBe(false)
        await waitFor(() => expect(onClose).toHaveBeenCalledTimes(2))
      })

      it('should close by a finger outside that presses nothing there, and by a mouse that does', async () => {
        const onClick = vi.fn()

        render(() => (
          fragment(
            Actions(),
            button({
              style: {
                marginTop: '200px'
              },
              onClick
            })(
              'Garden'
            )
          )
        ))

        const garden = screen.getByText('Garden')
        const finger = {
          pointerType: 'touch'
        }

        await userEvent.click(getButton())
        fireEvent.pointerDown(garden, finger)
        fireEvent.pointerUp(garden, finger)

        // Prevented, so that no click comes of it
        expect(fireEvent.touchEnd(garden)).toBe(false)
        expect(isOpen()).toBe(false)

        await userEvent.click(getButton())
        await userEvent.click(garden)

        expect(isOpen()).toBe(false)
        expect(onClick).toHaveBeenCalledOnce()
      })

      it('should close by Tab, which goes on from its button', async () => {
        render(() => (
          fragment(
            button()('Before'),
            Actions(),
            button()('After')
          )
        ))
        await userEvent.click(getButton())
        await userEvent.keyboard('{Tab}')

        expect(isOpen()).toBe(false)
        expect(screen.getByText('After')).toHaveFocus()

        await userEvent.click(getButton())
        await userEvent.keyboard('{Shift>}{Tab}')

        expect(isOpen()).toBe(false)
        expect(screen.getByText('Before')).toHaveFocus()
      })

      it('should take focus when it turns back from its way out', async () => {
        render(() => (
          fragment(
            style()(TRANSITION),
            Actions({
              class: 'fading'
            })
          )
        ))
        await userEvent.click(getButton())
        await userEvent.keyboard('{Escape}{ArrowUp}')

        expect(getItem('Delete')).toHaveFocus()
      })

      it('should hold focus while its items are on their way', async () => {
        const $loading = signal(true)

        render(() => (
          Menu()(
            MenuTrigger({
              as: Button,
              onClick() {
                setTimeout(() => $loading(false))
              }
            })(
              'Basil'
            ),
            MenuList({
              'aria-busy': $loading
            })(
              if_($loading)(
                () => 'Loading…',
                () => MenuItem()('Balcony')
              )
            )
          )
        ))
        await userEvent.click(getButton())

        expect(getMenu()).toHaveFocus()

        await screen.findByText('Balcony')
        await userEvent.keyboard('{ArrowDown}')

        expect(getItem('Balcony')).toHaveFocus()
      })

      it('should open and close as its owner says', () => {
        const $open = signal(true)

        render(Owned({
          $open
        }))

        expect(isOpen()).toBe(true)
        expect(getButton()).toHaveAttribute('aria-expanded', 'true')
        expect(getItem('Water')).toHaveFocus()

        $open(false)

        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveAttribute('aria-expanded', 'false')
        expect(getButton()).toHaveFocus()
      })

      it('should tell its owner as a person opens and closes it', async () => {
        const $open = signal(false)

        render(Owned({
          $open
        }))
        await userEvent.click(getButton())

        expect($open()).toBe(true)

        await userEvent.click(getItem('Water'))

        expect($open()).toBe(false)
      })

      it('should start on the first item when its owner opens it after an arrow has', async () => {
        const $open = signal(false)

        render(Owned({
          $open
        }))
        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')
        $open(false)
        $open(true)

        expect(getItem('Water')).toHaveFocus()
      })

      it('should start on the first item after an arrow on its button that came while it was open', async () => {
        const $open = signal(true)

        render(Owned({
          $open
        }))
        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')
        $open(false)
        $open(true)

        expect(getItem('Water')).toHaveFocus()
      })

      it('should start the words of an item where those of the others do', async () => {
        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem()('Water'),
              MenuItem()('Move to another room')
            )
          )
        ))
        await userEvent.click(getButton())

        const range = document.createRange()
        const items = [getItem('Water'), getItem('Move to another room')]
        const lefts = items.map((item) => {
          range.selectNodeContents(item)

          return Math.round(range.getBoundingClientRect().left)
        })

        expect(lefts[0]).toBe(lefts[1])
        expect(items[0].offsetWidth).toBe(items[1].offsetWidth)
      })

      it('should draw a line as wide as its items', async () => {
        render(() => (
          Menu()(
            MenuTrigger({
              as: Button
            })(
              'Basil'
            ),
            MenuList()(
              MenuItem()('Water'),
              hr()
            )
          )
        ))
        await userEvent.click(getButton())

        expect(screen.getByRole('separator').offsetWidth).toBe(getItem('Water').offsetWidth)
      })

      it('should give the button and the items their refs', async () => {
        const $trigger = signal<HTMLButtonElement | null>(null)
        const $list = signal<HTMLDivElement | null>(null)
        const $item = signal<HTMLButtonElement | null>(null)

        render(() => (
          Menu()(
            MenuTrigger({
              ref: $trigger,
              as: Button
            })(
              'Basil'
            ),
            MenuList({
              ref: $list
            })(
              MenuItem({
                ref: $item
              })(
                'Water'
              )
            )
          )
        ))
        await userEvent.click(getButton())

        expect($trigger()).toBe(getButton())
        expect($list()).toBe(getMenu())
        expect($item()).toBe(getItem('Water'))
      })

      it('should keep the list at its button when that becomes another element, and give focus back to it', async () => {
        const $shared = signal(false)

        render(() => (
          Menu()(
            swap_($shared, shared => (
              MenuTrigger({
                as: Button,
                style: {
                  position: 'fixed',
                  insetBlockStart: '100px',
                  insetInlineStart: shared ? '300px' : '100px'
                }
              })(
                'Basil'
              )
            )),
            MenuList()(
              MenuItem({
                onClick(event) {
                  event.preventDefault()
                  $shared(true)
                }
              })(
                'Share'
              )
            )
          )
        ))

        const former = getButton()

        await userEvent.click(former)
        await userEvent.keyboard('{Enter}')

        expect(getButton()).not.toBe(former)
        expect(getMenu().getBoundingClientRect().left).toBe(300)
        expect(getItem('Share')).toHaveFocus()

        await userEvent.keyboard('{Escape}')

        expect(getButton()).toHaveFocus()
      })

      it('should open at its button in a `show_` that has hidden it', async () => {
        const $shown = signal(true)

        render(() => (
          show_($shown, () => (
            Menu()(
              MenuTrigger({
                as: Button,
                style: {
                  position: 'fixed',
                  insetBlockStart: '100px',
                  insetInlineStart: '300px'
                }
              })(
                'Basil'
              ),
              MenuList()(
                MenuItem()('Water')
              )
            )
          ))
        ))
        $shown(false)
        $shown(true)
        await userEvent.click(getButton())

        expect(getMenu().getBoundingClientRect().left).toBe(300)
      })

      it('should take only what works', () => {
        type TriggerProps = Parameters<typeof MenuTrigger<typeof Button>>[0]

        expectTypeOf<TriggerProps['busy']>().toEqualTypeOf<ButtonProps['busy']>()
        expectTypeOf<TriggerProps['id']>().toEqualTypeOf<undefined>()
        expectTypeOf<object>().not.toExtend<Pick<TriggerProps, 'as'>>()
        expectTypeOf<MenuListProps>().not.toHaveProperty('open')
        expectTypeOf<MenuListProps['aria-labelledby']>().toEqualTypeOf<undefined>()
        expectTypeOf<MenuItemProps['tabIndex']>().toEqualTypeOf<undefined>()
        expectTypeOf<'option'>().not.toExtend<MenuItemProps['role']>()
      })
    })
  })
})
