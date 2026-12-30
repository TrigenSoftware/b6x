import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  get
} from '../../page.mock.ts'
import {
  type MenuStart,
  focusMenu,
  getMenuId,
  pressMenuKey,
  pressMenuTriggerKey
} from './menu.ts'

const ITEMS = `
  <button id="water" role="menuitem">Water</button>
  <button id="move" role="menuitem" disabled>Move</button>
  <div role="group" aria-label="More">
    <a id="open" role="menuitem" href="#basil">Open</a>
  </div>
  <hr>
  <button id="delete" role="menuitem">Delete</button>
`

function appendMenu(items: string) {
  append(`
    <div id="basil-menu" role="menu" tabindex="-1">${items}</div>
  `)

  return get('basil-menu')
}

describe('common', () => {
  describe('components', () => {
    describe('Menu', () => {
      describe('menu', () => {
        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('getMenuId', () => {
          it('should derive the id of the list from that of the button', () => {
            expect(getMenuId('basil')).toBe('basil-menu')
          })
        })

        describe('focusMenu', () => {
          it('should start on the first item', () => {
            appendMenu(ITEMS)
            focusMenu('basil', 'first')

            expect(get('water')).toHaveFocus()
          })

          it('should start on the last item', () => {
            appendMenu(ITEMS)
            focusMenu('basil', 'last')

            expect(get('delete')).toHaveFocus()
          })

          it('should pass over a disabled item', () => {
            appendMenu(`
              <button role="menuitem" disabled>Water</button>
              <button id="move" role="menuitem">Move</button>
            `)
            focusMenu('basil', 'first')

            expect(get('move')).toHaveFocus()
          })

          it('should start on the chosen item of a menu of choices alone', () => {
            appendMenu(`
              <button role="menuitemradio" aria-checked="false">Can edit</button>
              <button id="view" role="menuitemradio" aria-checked="true">Can view</button>
              <button id="water" role="menuitemradio" aria-checked="false">Can water</button>
            `)
            focusMenu('basil', 'first')

            expect(get('view')).toHaveFocus()

            focusMenu('basil', 'last')

            expect(get('water')).toHaveFocus()
          })

          it('should start on the first chosen item of a menu where a few may be chosen', () => {
            appendMenu(`
              <button role="menuitemcheckbox" aria-checked="false">Herbs</button>
              <button id="flowers" role="menuitemcheckbox" aria-checked="true">Flowers</button>
              <button role="menuitemcheckbox" aria-checked="true">Trees</button>
            `)
            focusMenu('basil', 'first')

            expect(get('flowers')).toHaveFocus()
          })

          it('should pass over a hidden item', () => {
            appendMenu(`
              <button role="menuitem" hidden>Water</button>
              <button id="move" role="menuitem">Move</button>
              <button id="delete" role="menuitem">Delete</button>
              <div style="display: none"><button role="menuitem">Theme</button></div>
            `)
            focusMenu('basil', 'first')

            expect(get('move')).toHaveFocus()

            focusMenu('basil', 'last')

            expect(get('delete')).toHaveFocus()
          })

          it('should start on the first item when the choices stand among actions', () => {
            appendMenu(`
              <button id="edit" role="menuitem">Edit</button>
              <button role="menuitemradio" aria-checked="true">English</button>
            `)
            focusMenu('basil', 'first')

            expect(get('edit')).toHaveFocus()
          })

          it('should start on the first choice when none is chosen', () => {
            appendMenu(`
              <button id="edit" role="menuitemradio" aria-checked="false">Can edit</button>
              <button role="menuitemradio" aria-checked="false">Can view</button>
            `)
            focusMenu('basil', 'first')

            expect(get('edit')).toHaveFocus()
          })

          it('should start on the menu itself while it has no items', () => {
            appendMenu('Loading…')
            focusMenu('basil', 'first')

            expect(get('basil-menu')).toHaveFocus()
          })
        })

        describe('pressMenuTriggerKey', () => {
          // The item that each key opens the menu on
          function appendButton(attributes = '') {
            const starts: (MenuStart | undefined)[] = []

            append(`<button id="basil" ${attributes}>Basil</button>`)
            get('basil').addEventListener('keydown', event => starts.push(pressMenuTriggerKey(event)))
            get('basil').focus()

            return starts
          }

          it('should open it on the first item by the arrow down, and on the last by the arrow up', async () => {
            const starts = appendButton()

            await userEvent.keyboard('{ArrowDown}{ArrowUp}')

            expect(starts).toEqual(['first', 'last'])
          })

          it('should leave the other keys alone', async () => {
            const starts = appendButton()

            await userEvent.keyboard('{Enter}{Home}a')

            expect(starts).toEqual([undefined, undefined, undefined])
          })

          it('should leave alone a key that is prevented', async () => {
            const starts = appendButton()

            get('basil').addEventListener('keydown', event => event.preventDefault(), {
              capture: true
            })
            await userEvent.keyboard('{ArrowDown}')

            expect(starts).toEqual([undefined])
          })

          it('should leave a shortcut alone', async () => {
            const starts = appendButton()

            await userEvent.keyboard('{Meta>}{ArrowDown}{/Meta}')

            expect(starts).toEqual([undefined, undefined])
          })

          it('should not open it from a busy button', async () => {
            const starts = appendButton('aria-disabled="true"')

            await userEvent.keyboard('{ArrowDown}')

            expect(starts).toEqual([undefined])
          })
        })

        describe('pressMenuKey', () => {
          // Whether the menu is to close, by each key
          function appendOpenMenu(items: string) {
            const closes: boolean[] = []

            appendMenu(items).addEventListener('keydown', event => closes.push(pressMenuKey(event)))
            focusMenu('basil', 'first')

            return closes
          }

          it('should go through the items by the arrows', async () => {
            appendOpenMenu(ITEMS)
            await userEvent.keyboard('{ArrowDown}')

            expect(get('open')).toHaveFocus()

            await userEvent.keyboard('{ArrowUp}')

            expect(get('water')).toHaveFocus()
          })

          it('should go round from the last item to the first and back', async () => {
            appendOpenMenu(ITEMS)
            await userEvent.keyboard('{ArrowUp}')

            expect(get('delete')).toHaveFocus()

            await userEvent.keyboard('{ArrowDown}')

            expect(get('water')).toHaveFocus()
          })

          it('should pass over a hidden item', async () => {
            appendOpenMenu(ITEMS)
            get('open').parentElement!.style.display = 'none'
            await userEvent.keyboard('{ArrowDown}')

            expect(get('delete')).toHaveFocus()
          })

          it('should go to the last item and to the first by End and Home', async () => {
            appendOpenMenu(ITEMS)
            await userEvent.keyboard('{End}')

            expect(get('delete')).toHaveFocus()

            await userEvent.keyboard('{Home}')

            expect(get('water')).toHaveFocus()
          })

          it('should draw the ring of the item after a press by a mouse too', async () => {
            appendOpenMenu(ITEMS)
            await userEvent.click(get('delete'))
            // By a script: after a key of a person Chrome draws it by itself, and Safari before 27 does not
            get('delete').dispatchEvent(new KeyboardEvent('keydown', {
              key: 'ArrowUp',
              bubbles: true
            }))

            expect(get('open').matches(':focus-visible')).toBe(true)
          })

          it('should go in from the menu itself', async () => {
            const menu = appendMenu('Loading…')

            menu.addEventListener('keydown', pressMenuKey)
            focusMenu('basil', 'first')
            menu.innerHTML = ITEMS
            await userEvent.keyboard('{ArrowUp}')

            expect(get('delete')).toHaveFocus()

            menu.focus()
            await userEvent.keyboard('{ArrowDown}')

            expect(get('water')).toHaveFocus()
          })

          it('should leave alone a key that is prevented', async () => {
            const closes = appendOpenMenu(ITEMS)

            get('basil-menu').addEventListener('keydown', event => event.preventDefault(), {
              capture: true
            })
            await userEvent.keyboard('{ArrowDown}{Tab}')

            expect(get('water')).toHaveFocus()
            expect(closes).toEqual([false, false])
          })

          it('should leave a shortcut alone', async () => {
            const onKeyDown = vi.fn((event: Event) => event.defaultPrevented)

            appendOpenMenu(ITEMS)
            await userEvent.keyboard('{Alt>}')
            document.body.addEventListener('keydown', onKeyDown, {
              once: true
            })
            await userEvent.keyboard('{ArrowDown}{/Alt}')

            expect(get('water')).toHaveFocus()
            expect(onKeyDown).toHaveReturnedWith(false)
          })

          it('should press a link by Space, and leave the page where it is', async () => {
            const onClick = vi.fn((event: Event) => event.preventDefault())
            const onKeyDown = vi.fn((event: Event) => event.defaultPrevented)

            appendOpenMenu(ITEMS)
            get('open').addEventListener('click', onClick)
            get('open').focus()
            document.body.addEventListener('keydown', onKeyDown, {
              once: true
            })
            await userEvent.keyboard(' ')

            expect(onClick).toHaveBeenCalledOnce()
            expect(onKeyDown).toHaveReturnedWith(true)
          })

          it('should leave the press of a button by Space to the browser', async () => {
            const onClick = vi.fn()

            appendOpenMenu(ITEMS)
            get('water').addEventListener('click', onClick)
            await userEvent.keyboard(' ')

            expect(onClick).toHaveBeenCalledOnce()
          })

          it('should keep the arrows from what is under the menu', async () => {
            const onKeyDown = vi.fn((event: Event) => event.defaultPrevented)

            appendOpenMenu(ITEMS)
            document.body.addEventListener('keydown', onKeyDown, {
              once: true
            })
            await userEvent.keyboard('{ArrowRight}')

            expect(get('water')).toHaveFocus()
            expect(onKeyDown).toHaveReturnedWith(true)
          })

          it('should close it by Tab', async () => {
            const closes = appendOpenMenu(ITEMS)

            await userEvent.keyboard('{ArrowDown}{Enter}')

            expect(closes).toEqual([false, false])

            await userEvent.keyboard('{Tab}')

            expect(closes).toEqual([false, false, true])
          })
        })
      })
    })
  })
})
