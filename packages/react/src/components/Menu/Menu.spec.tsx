import {
  createRef,
  useState
} from 'react'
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
} from '@testing-library/react'
// Before the button, so that its styles load after those of an item, which are to win all the same
import {
  type MenuItemProps,
  type MenuListProps,
  type MenuProps,
  type MenuTriggerProps,
  Menu,
  MenuItem,
  MenuList,
  MenuTrigger
} from './Menu.tsx'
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
  busy?: boolean
}

function Actions({
  busy,
  ...props
}: ActionsProps) {
  return (
    <Menu>
      <MenuTrigger
        as={Button}
        busy={busy}
      >
        Basil
      </MenuTrigger>
      <MenuList {...props}>
        <MenuItem>Water</MenuItem>
        <MenuItem disabled>Move</MenuItem>
        <MenuItem>Delete</MenuItem>
      </MenuList>
    </Menu>
  )
}

function Owned(props: Omit<MenuProps, 'children'>) {
  return (
    <Menu {...props}>
      <MenuTrigger as={Button}>Basil</MenuTrigger>
      <MenuList>
        <MenuItem>Water</MenuItem>
        <MenuItem>Delete</MenuItem>
      </MenuList>
    </Menu>
  )
}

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

describe('react', () => {
  describe('components', () => {
    describe('Menu', () => {
      afterEach(() => {
        history.replaceState(null, '', ' ')
      })

      it('should join the button and the list', () => {
        render(
          <Actions/>
        )

        expect(getButton()).toHaveAttribute('aria-haspopup', 'menu')
        expect(getButton()).toHaveAttribute('aria-controls', getMenu().id)
        expect(getMenu()).toHaveAttribute('aria-labelledby', getButton().id)
        expect(getMenu()).toBeEmptyDOMElement()
      })

      it('should derive the ids from the one given', () => {
        render(
          <Menu id='basil'>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList/>
          </Menu>
        )

        expect(getButton()).toHaveAttribute('id', 'basil')
        expect(getMenu()).toHaveAttribute('id', 'basil-menu')
      })

      it('should open with a press on its first item, and close with another', async () => {
        render(
          <Actions/>
        )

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
        render(
          <Actions/>
        )
        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')

        expect(getItem('Delete')).toHaveFocus()

        await userEvent.keyboard('{Escape}{ArrowDown}')

        expect(getItem('Water')).toHaveFocus()
      })

      it('should stay closed while its button is busy', async () => {
        render(
          <Actions busy/>
        )
        getButton().focus()
        await userEvent.keyboard('{ArrowDown}{Enter}')

        expect(isOpen()).toBe(false)
      })

      it('should stay closed when its button prevents that', async () => {
        render(
          <Menu>
            <MenuTrigger
              as={Button}
              onClick={event => event.preventDefault()}
            >
              Basil
            </MenuTrigger>
            <MenuList>
              <MenuItem>Water</MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())

        expect(isOpen()).toBe(false)
      })

      it('should leave alone the keys that are prevented', async () => {
        render(
          <Menu>
            <MenuTrigger
              as={Button}
              onKeyDown={event => event.preventDefault()}
            >
              Basil
            </MenuTrigger>
            <MenuList onKeyDown={event => event.preventDefault()}>
              <MenuItem>Water</MenuItem>
              <MenuItem>Share</MenuItem>
            </MenuList>
          </Menu>
        )
        getButton().focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(isOpen()).toBe(false)

        await userEvent.click(getButton())
        await userEvent.keyboard('{End}{Tab}')

        expect(isOpen()).toBe(true)
        expect(getItem('Water')).toHaveFocus()
      })

      it('should open on the chosen one of choices alone', async () => {
        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem
                role='menuitemradio'
                aria-checked={false}
              >
                Can edit
              </MenuItem>
              <MenuItem
                role='menuitemradio'
                aria-checked
              >
                Can view
              </MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())

        expect(getItem('Can view')).toHaveFocus()
      })

      it('should go through its items by the arrows, and keep them out of the way of Tab', async () => {
        const onKeyDown = vi.fn()

        render(
          <Actions onKeyDown={onKeyDown}/>
        )
        await userEvent.click(getButton())
        await userEvent.keyboard('{ArrowDown}')

        expect(getItem('Delete')).toHaveFocus()
        expect(getItem('Delete')).toHaveAttribute('tabindex', '-1')
        expect(onKeyDown).toHaveBeenCalledOnce()
      })

      it('should close as an item is chosen, with focus back on its button', async () => {
        const onClick = vi.fn()

        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem onClick={onClick}>Water</MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())
        await userEvent.click(getItem('Water'))

        expect(onClick).toHaveBeenCalledOnce()
        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveFocus()
      })

      it('should give focus back to its button when the item goes with its press', async () => {
        function Changing() {
          const [archived, setArchived] = useState(false)

          return (
            <Menu>
              <MenuTrigger as={Button}>Basil</MenuTrigger>
              <MenuList>
                {!archived && <MenuItem onClick={() => setArchived(true)}>Archive</MenuItem>}
                <MenuItem>Delete</MenuItem>
              </MenuList>
            </Menu>
          )
        }

        render(
          <Changing/>
        )
        await userEvent.click(getButton())
        await userEvent.click(getItem('Archive'))

        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveFocus()
      })

      it('should stay open when the item prevents that', async () => {
        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem
                role='menuitemcheckbox'
                onClick={event => event.preventDefault()}
                aria-checked
              >
                Herbs
              </MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())
        await userEvent.click(getItem('Herbs'))

        expect(isOpen()).toBe(true)
      })

      it('should stay open as a busy item is pressed', async () => {
        const onClick = vi.fn()

        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem
                busy
                onClick={onClick}
              >
                Water
              </MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())
        await userEvent.click(getItem('Water'), {
          force: true
        })

        expect(isOpen()).toBe(true)
        expect(onClick).not.toHaveBeenCalled()
      })

      it('should take a link as an item', async () => {
        const onClick = vi.fn()

        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem
                as='a'
                href='#basil'
                onClick={event => onClick(event.currentTarget.hash)}
              >
                Open
              </MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())
        await userEvent.click(getItem('Open'))

        expect(onClick).toHaveBeenCalledWith('#basil')
        expect(location.hash).toBe('#basil')
        expect(isOpen()).toBe(false)
      })

      it('should close by Escape, and by a press outside', async () => {
        const onClose = vi.fn()

        render(
          <>
            <Actions onClose={onClose}/>
            <p
              style={{
                marginTop: 200
              }}
            >
              Garden
            </p>
          </>
        )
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

        render(
          <>
            <Actions/>
            <button
              style={{
                marginTop: 200
              }}
              onClick={onClick}
            >
              Garden
            </button>
          </>
        )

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
        render(
          <>
            <button>Before</button>
            <Actions/>
            <button>After</button>
          </>
        )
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
        render(
          <>
            <style>
              {TRANSITION}
            </style>
            <Actions className='fading'/>
          </>
        )
        await userEvent.click(getButton())
        await userEvent.keyboard('{Escape}{ArrowUp}')

        expect(getItem('Delete')).toHaveFocus()
      })

      it('should hold focus while its items are on their way', async () => {
        function Gardens() {
          const [loading, setLoading] = useState(true)

          return (
            <Menu>
              <MenuTrigger
                as={Button}
                onClick={() => setTimeout(() => setLoading(false))}
              >
                Basil
              </MenuTrigger>
              <MenuList aria-busy={loading}>
                {loading ? 'Loading…' : <MenuItem>Balcony</MenuItem>}
              </MenuList>
            </Menu>
          )
        }

        render(
          <Gardens/>
        )
        await userEvent.click(getButton())

        expect(getMenu()).toHaveFocus()

        await screen.findByText('Balcony')
        await userEvent.keyboard('{ArrowDown}')

        expect(getItem('Balcony')).toHaveFocus()
      })

      it('should open and close as its owner says', () => {
        const { rerender } = render(
          <Owned open/>
        )

        expect(isOpen()).toBe(true)
        expect(getButton()).toHaveAttribute('aria-expanded', 'true')
        expect(getItem('Water')).toHaveFocus()

        rerender(
          <Owned open={false}/>
        )

        expect(isOpen()).toBe(false)
        expect(getButton()).toHaveAttribute('aria-expanded', 'false')
        expect(getButton()).toHaveFocus()
      })

      it('should ask its owner, and stay until that agrees', async () => {
        const onOpenChange = vi.fn()
        const { rerender } = render(
          <Owned
            open={false}
            onOpenChange={onOpenChange}
          />
        )

        await userEvent.click(getButton())

        expect(onOpenChange).toHaveBeenLastCalledWith(true)
        expect(isOpen()).toBe(false)

        rerender(
          <Owned
            open
            onOpenChange={onOpenChange}
          />
        )
        await userEvent.keyboard('{Escape}')

        expect(onOpenChange).toHaveBeenLastCalledWith(false)
        expect(isOpen()).toBe(true)
      })

      it('should leave focus on its item when its owner keeps it open', async () => {
        const { rerender } = render(
          <Owned open={false}/>
        )

        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')
        rerender(
          <Owned open/>
        )
        await userEvent.keyboard('{Escape}')

        expect(getItem('Delete')).toHaveFocus()
      })

      it('should start on the first item when its owner opens it after an arrow has', async () => {
        const { rerender } = render(
          <Owned open={false}/>
        )

        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')
        rerender(
          <Owned open/>
        )
        rerender(
          <Owned open={false}/>
        )
        rerender(
          <Owned open/>
        )

        expect(getItem('Water')).toHaveFocus()
      })

      it('should start on the first item after an arrow on its button that came while it was open', async () => {
        const { rerender } = render(
          <Owned open/>
        )

        getButton().focus()
        await userEvent.keyboard('{ArrowUp}')
        rerender(
          <Owned open={false}/>
        )
        rerender(
          <Owned open/>
        )

        expect(getItem('Water')).toHaveFocus()
      })

      it('should tell of what a person does while it opens and closes by itself', async () => {
        const onOpenChange = vi.fn()

        render(
          <Owned onOpenChange={onOpenChange}/>
        )
        await userEvent.click(getButton())
        await userEvent.click(getItem('Water'))

        expect(onOpenChange.mock.calls).toEqual([[true], [false]])
      })

      it('should start the words of an item where those of the others do', async () => {
        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem>Water</MenuItem>
              <MenuItem>Move to another room</MenuItem>
            </MenuList>
          </Menu>
        )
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
        render(
          <Menu>
            <MenuTrigger as={Button}>Basil</MenuTrigger>
            <MenuList>
              <MenuItem>Water</MenuItem>
              <hr/>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())

        expect(screen.getByRole('separator').offsetWidth).toBe(getItem('Water').offsetWidth)
      })

      it('should give the button and the items their refs', async () => {
        const triggerRef = createRef<HTMLButtonElement>()
        const listRef = createRef<HTMLDivElement>()
        const itemRef = createRef<HTMLButtonElement>()

        render(
          <Menu>
            <MenuTrigger
              ref={triggerRef}
              as={Button}
            >
              Basil
            </MenuTrigger>
            <MenuList ref={listRef}>
              <MenuItem ref={itemRef}>Water</MenuItem>
            </MenuList>
          </Menu>
        )
        await userEvent.click(getButton())

        expect(triggerRef.current).toBe(getButton())
        expect(listRef.current).toBe(getMenu())
        expect(itemRef.current).toBe(getItem('Water'))
      })

      it('should keep the list at its button when that becomes another element, and give focus back to it', async () => {
        const triggerRef = createRef<never>()

        function Plant() {
          const [shared, setShared] = useState(false)

          return (
            <Menu>
              <MenuTrigger
                ref={triggerRef}
                as={shared ? 'summary' : Button as never}
                style={{
                  position: 'fixed',
                  insetBlockStart: 100,
                  insetInlineStart: shared ? 300 : 100
                }}
                tabIndex={0}
              >
                Basil
              </MenuTrigger>
              <MenuList>
                <MenuItem
                  onClick={(event) => {
                    event.preventDefault()
                    setShared(true)
                  }}
                >
                  Share
                </MenuItem>
              </MenuList>
            </Menu>
          )
        }

        render(
          <Plant/>
        )

        const former = getButton()

        await userEvent.click(former)
        await userEvent.keyboard('{Enter}')

        expect(getButton()).not.toBe(former)
        expect(triggerRef.current).toBe(getButton())
        expect(getMenu().getBoundingClientRect().left).toBe(300)
        expect(getItem('Share')).toHaveFocus()

        await userEvent.keyboard('{Escape}')

        expect(getButton()).toHaveFocus()
      })

      it('should take only what works', () => {
        expectTypeOf<MenuTriggerProps<typeof Button>['busy']>().toEqualTypeOf<ButtonProps['busy']>()
        expectTypeOf<MenuTriggerProps<typeof Button>['id']>().toEqualTypeOf<undefined>()
        expectTypeOf<MenuListProps>().not.toHaveProperty('open')
        expectTypeOf<MenuListProps['aria-labelledby']>().toEqualTypeOf<undefined>()
        expectTypeOf<MenuItemProps['tabIndex']>().toEqualTypeOf<undefined>()
        expectTypeOf<'option'>().not.toExtend<MenuItemProps['role']>()
      })
    })
  })
})
