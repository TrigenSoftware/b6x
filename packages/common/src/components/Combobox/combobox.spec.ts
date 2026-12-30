import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import { COMPOSING } from '../../events.mock.ts'
import {
  append,
  drawPage,
  get,
  scrollPage
} from '../../page.mock.ts'
import { showPopover } from '../Popover/index.ts'
import popoverStyles from '../Popover/Popover.module.css'
import {
  type ComboboxStart,
  pressCombobox,
  pressComboboxKey,
  watchOptions
} from './combobox.ts'
import styles from './Combobox.module.css'

const OPTIONS = `
  <button id="basil" role="option" aria-selected="false">Basil</button>
  <button id="cactus" role="option" aria-selected="false" disabled>Cactus</button>
  <a id="dill" role="option" aria-selected="false" href="#dill">Dill</a>
  <button id="mint" role="option" aria-selected="false">Mint</button>
`

function appendCombobox(options = OPTIONS) {
  append(`
    <input id="field" aria-expanded="false" aria-controls="list">
    <div id="popover" popover="manual">
      <div id="list" role="listbox">${options}</div>
    </div>
  `)
  get('popover').showPopover()
}

function press(key: string, {
  autoHighlight,
  ...init
}: KeyboardEventInit & {
  autoHighlight?: boolean
} = {}) {
  const setStart = vi.fn()
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init
  })

  get('field').addEventListener('keydown', event => pressComboboxKey(event, autoHighlight, setStart), {
    once: true
  })
  get('field').dispatchEvent(event)

  return {
    setStart,
    event
  }
}

function watch({
  start = 'none',
  autoHighlight
}: {
  start?: ComboboxStart
  autoHighlight?: boolean
} = {}) {
  const onClose = vi.fn()

  return {
    onClose,
    stop: watchOptions(get('popover'), get('field'), start, autoHighlight, onClose)
  }
}

function setOptions(options: string) {
  get('list').innerHTML = options

  return drawPage()
}

function type(text: string) {
  get<HTMLInputElement>('field').value = text
  get('field').dispatchEvent(new InputEvent('input', {
    bubbles: true
  }))
}

function move(id: string) {
  get(id).dispatchEvent(new MouseEvent('mousemove', {
    bubbles: true
  }))
}

function getHighlighted() {
  const highlighted = document.querySelectorAll('[aria-selected=true]')

  expect(get('field').getAttribute('aria-activedescendant')).toBe(highlighted[0]?.id ?? null)
  expect(highlighted.length).toBeLessThanOrEqual(1)

  return highlighted[0]?.id
}

describe('common', () => {
  describe('components', () => {
    describe('Combobox', () => {
      describe('combobox', () => {
        afterEach(() => {
          document.body.replaceChildren()
          vi.restoreAllMocks()
          vi.unstubAllGlobals()
        })

        describe('pressCombobox', () => {
          // Whether the list is to open, at each press
          function hear() {
            const opens: boolean[] = []

            get('field').addEventListener('click', event => opens.push(pressCombobox(event)))

            return opens
          }

          it('should open the list at a press on the field', async () => {
            appendCombobox()

            const opens = hear()

            await userEvent.click(get('field'))

            expect(opens).toEqual([true])
            expect(get('field').inputMode).toBe('')
          })

          it('should open it at the `click()` of a script, with focus in the field and the on-screen keyboard down', () => {
            appendCombobox()

            const opens = hear()

            get('field').click()

            expect(opens).toEqual([true])
            expect(document.activeElement).toBe(get('field'))
            expect(get('field').inputMode).toBe('none')
          })

          it('should do nothing in a field that is read-only, nor at a press that is prevented', () => {
            appendCombobox()
            get<HTMLInputElement>('field').readOnly = true

            const opens = hear()

            get('field').click()
            get<HTMLInputElement>('field').readOnly = false
            get('field').addEventListener('click', event => event.preventDefault(), true)
            get('field').click()

            expect(opens).toEqual([false, false])
            expect(document.activeElement).toBe(document.body)
          })

          it('should leave a list that shows its options as it is', () => {
            appendCombobox()

            const opens = hear()
            const { stop } = watch()

            get('field').click()
            stop()
            get('field').click()

            expect(opens).toEqual([false, true])
          })
        })

        describe('pressComboboxKey', () => {
          it('should open a closed list by the arrows', () => {
            appendCombobox()

            const {
              setStart,
              event
            } = press('ArrowDown')

            expect(setStart).toHaveBeenCalledWith('first')
            expect(event.defaultPrevented).toBe(true)
            expect(press('ArrowUp').setStart).toHaveBeenCalledWith('last')
          })

          it('should go through the options of an open one and round, past a disabled one', () => {
            appendCombobox()

            const { stop } = watch()
            const visited = [
              'ArrowDown',
              'ArrowDown',
              'ArrowDown',
              'ArrowDown',
              'ArrowUp',
              'ArrowUp'
            ].map((key) => {
              expect(press(key).setStart).not.toHaveBeenCalled()

              return getHighlighted()
            })

            expect(visited).toEqual([
              'basil',
              'dill',
              'mint',
              'basil',
              'mint',
              'dill'
            ])

            stop()
          })

          it('should pass over an option that is hidden, itself or with its group', () => {
            appendCombobox(`
              <button id="basil" role="option" aria-selected="false">Basil</button>
              <button id="cactus" role="option" aria-selected="false" hidden>Cactus</button>
              <div role="group" hidden><button id="dill" role="option" aria-selected="false">Dill</button></div>
              <button id="mint" role="option" aria-selected="false">Mint</button>
            `)

            const { stop } = watch()
            const visited = ['ArrowDown', 'ArrowDown', 'ArrowDown'].map((key) => {
              press(key)

              return getHighlighted()
            })

            expect(visited).toEqual(['basil', 'mint', 'basil'])

            stop()
          })

          it('should bring the option into sight', () => {
            appendCombobox()
            get('popover').style.cssText = 'block-size: 60px; overflow: auto'
            get('list').style.cssText = 'display: grid; block-size: 200px'

            const { stop } = watch()

            press('ArrowUp')

            expect(get('mint').getBoundingClientRect().bottom).toBeLessThanOrEqual(
              get('popover').getBoundingClientRect().bottom
            )

            stop()
          })

          it('should take the highlighted option by Enter', () => {
            appendCombobox()

            const { stop } = watch()
            const onClick = vi.fn()

            get('basil').addEventListener('click', onClick)
            press('ArrowDown')

            const {
              setStart,
              event
            } = press('Enter')

            expect(onClick).toHaveBeenCalledOnce()
            expect(event.defaultPrevented).toBe(true)
            expect(setStart).not.toHaveBeenCalled()

            stop()
          })

          it('should close the list by Enter with none highlighted, and let the form have it', () => {
            appendCombobox()

            const { stop } = watch()
            const {
              setStart,
              event
            } = press('Enter')

            expect(setStart).toHaveBeenCalledWith(undefined)
            expect(event.defaultPrevented).toBe(false)

            stop()
          })

          it('should wait with Enter for the options where the first of them is highlighted by itself', () => {
            appendCombobox()
            get('list').ariaBusy = 'true'

            const { stop } = watch({
              autoHighlight: true
            })
            const {
              setStart,
              event
            } = press('Enter', {
              autoHighlight: true
            })

            expect(setStart).not.toHaveBeenCalled()
            expect(event.defaultPrevented).toBe(true)
            expect(press('Enter').setStart).toHaveBeenCalledWith(undefined)

            stop()
          })

          it('should leave a key of the input method, of another handler and of the caret alone', () => {
            appendCombobox()

            const { stop } = watch()

            expect(press('ArrowDown', COMPOSING).event.defaultPrevented).toBe(false)
            expect(press('Enter', COMPOSING).setStart).not.toHaveBeenCalled()
            expect(press('ArrowLeft').event.defaultPrevented).toBe(false)
            expect(press('Home').event.defaultPrevented).toBe(false)

            get('field').addEventListener('keydown', event => event.preventDefault())
            press('ArrowDown')

            expect(getHighlighted()).toBe(undefined)

            stop()
          })

          it('should leave an arrow held with Ctrl, Meta or Shift to the caret', () => {
            appendCombobox()

            for (const held of ['ctrlKey', 'metaKey', 'shiftKey']) {
              const {
                setStart,
                event
              } = press('ArrowDown', {
                [held]: true
              })

              expect(setStart).not.toHaveBeenCalled()
              expect(event.defaultPrevented).toBe(false)
            }
          })

          it('should open the list by an arrow with Alt, as that of a select', () => {
            appendCombobox()

            expect(press('ArrowDown', {
              altKey: true
            }).setStart).toHaveBeenCalledWith('first')
          })

          it('should do nothing in a field that is read-only', () => {
            appendCombobox()
            get<HTMLInputElement>('field').readOnly = true

            const {
              setStart,
              event
            } = press('ArrowDown')

            expect(setStart).not.toHaveBeenCalled()
            expect(event.defaultPrevented).toBe(false)
          })
        })

        describe('watchOptions', () => {
          it('should say that the field is expanded while there are options', async () => {
            appendCombobox('')

            const { stop } = watch()

            expect(get('field')).toHaveAttribute('aria-expanded', 'false')

            await setOptions(OPTIONS)

            expect(get('field')).toHaveAttribute('aria-expanded', 'true')

            stop()

            expect(get('field')).toHaveAttribute('aria-expanded', 'false')
          })

          it('should start on the first option or the last, once there is one', async () => {
            appendCombobox()

            const { stop } = watch({
              start: 'last'
            })

            expect(getHighlighted()).toBe('mint')

            stop()

            expect(getHighlighted()).toBe(undefined)

            await setOptions('')

            const { stop: stopAnother } = watch({
              start: 'first'
            })

            await setOptions(OPTIONS)

            expect(getHighlighted()).toBe('basil')

            stopAnother()
          })

          it('should highlight none by itself', async () => {
            appendCombobox()

            const { stop } = watch()

            expect(getHighlighted()).toBe(undefined)

            await setOptions(OPTIONS)

            expect(getHighlighted()).toBe(undefined)

            stop()
          })

          it('should highlight the first option by itself when asked, and go on to that of the new ones', async () => {
            appendCombobox()

            const { stop } = watch({
              autoHighlight: true
            })

            expect(getHighlighted()).toBe('basil')

            get('list').insertAdjacentHTML('afterbegin', '<button id="aloe" role="option" aria-selected="false">Aloe</button>')
            await drawPage()

            expect(getHighlighted()).toBe('aloe')

            stop()
          })

          it('should highlight none by itself while the options are those of the former text', async () => {
            appendCombobox()

            const { stop } = watch({
              autoHighlight: true
            })

            get('list').ariaBusy = 'true'
            await drawPage()

            expect(getHighlighted()).toBe(undefined)

            get('list').ariaBusy = 'false'
            await drawPage()

            expect(getHighlighted()).toBe('basil')

            stop()
          })

          it('should keep the option that the person has gone to while it is there', async () => {
            appendCombobox()

            const { stop } = watch({
              autoHighlight: true
            })

            press('ArrowDown')
            get('basil').remove()
            await drawPage()

            expect(getHighlighted()).toBe('dill')

            get('dill').remove()
            await drawPage()

            expect(getHighlighted()).toBe('mint')

            stop()
          })

          it('should take the highlight off as the person types', () => {
            appendCombobox()

            const { stop } = watch({
              start: 'first'
            })

            type('b')

            expect(getHighlighted()).toBe(undefined)

            stop()
          })

          it('should start on none once the person has typed on before the options', async () => {
            appendCombobox('')

            const { stop } = watch({
              start: 'first'
            })

            type('b')
            await setOptions(OPTIONS)

            expect(getHighlighted()).toBe(undefined)

            stop()
          })

          it('should highlight an option that a mouse moves onto, and no disabled one', () => {
            appendCombobox()

            const { stop } = watch()

            move('mint')

            expect(getHighlighted()).toBe('mint')

            move('cactus')
            move('list')

            expect(getHighlighted()).toBe('mint')

            stop()
          })

          it('should keep the option that a mouse is at as the others change', async () => {
            appendCombobox()

            const { stop } = watch()

            move('mint')
            get('mint').textContent = '✓ Mint'
            await drawPage()

            expect(getHighlighted()).toBe('mint')

            stop()
          })

          it('should leave none highlighted by a mouse that has only crossed the list', () => {
            appendCombobox()

            const { stop } = watch()

            move('mint')
            get('popover').dispatchEvent(new MouseEvent('mouseleave'))

            expect(getHighlighted()).toBe(undefined)

            stop()
          })

          it('should go back to the first option as the mouse leaves where that is highlighted by itself', () => {
            appendCombobox()

            const { stop } = watch({
              autoHighlight: true
            })

            move('mint')
            get('popover').dispatchEvent(new MouseEvent('mouseleave'))

            expect(getHighlighted()).toBe('basil')

            stop()
          })

          it('should keep the option that the arrows have gone to as the mouse leaves', () => {
            appendCombobox()

            const { stop } = watch()

            move('basil')
            press('ArrowDown')
            get('popover').dispatchEvent(new MouseEvent('mouseleave'))

            expect(getHighlighted()).toBe('dill')

            stop()
          })

          it.each(['disabled', 'hidden'] as const)('should take the highlight off an option that comes to be %s', async (state) => {
            appendCombobox()

            const { stop } = watch({
              start: 'first'
            })

            get<HTMLButtonElement>('basil')[state] = true
            await drawPage()

            expect(getHighlighted()).toBe(undefined)

            stop()
          })

          it('should say that the field is not expanded once every option is hidden', async () => {
            appendCombobox()

            const { stop } = watch()

            get('list').hidden = true
            await drawPage()

            expect(get('field').ariaExpanded).toBe('false')

            stop()
          })

          it('should leave focus in the field as the list is pressed', () => {
            appendCombobox()

            const { stop } = watch()
            const event = new MouseEvent('mousedown', {
              bubbles: true,
              cancelable: true
            })

            get('mint').dispatchEvent(event)

            expect(event.defaultPrevented).toBe(true)

            stop()
          })

          it('should close as the field comes to take no value', async () => {
            appendCombobox()

            const {
              onClose,
              stop
            } = watch()

            get<HTMLInputElement>('field').readOnly = true
            await drawPage()

            expect(onClose).toHaveBeenCalledOnce()

            stop()
            get<HTMLInputElement>('field').readOnly = false

            const {
              onClose: onAnotherClose,
              stop: stopAnother
            } = watch()

            get<HTMLInputElement>('field').disabled = true
            await drawPage()

            expect(onAnotherClose).toHaveBeenCalledOnce()

            stopAnother()
          })

          describe('by the room for the list', () => {
            // How far the end of the list is over the field, or its start under it
            function getGaps() {
              const field = get('field').getBoundingClientRect()
              const list = get('popover').getBoundingClientRect()

              return {
                over: Math.round(field.top - list.bottom),
                under: Math.round(list.top - field.bottom)
              }
            }

            function open(place: string, size = 'block-size: 100px') {
              append(`
                <input id="field" style="position: fixed; ${place}">
                <div id="popover" class="${popoverStyles.root} ${styles.popover}" popover="manual">
                  <div style="${size}"></div>
                </div>
              `)
              showPopover(get('popover'), get('field'))

              return watch()
            }

            // What a phone tells of the part of the window that is seen, as the on-screen keyboard covers the rest
            function stubViewport() {
              const viewport = Object.assign(new EventTarget(), {
                pageTop: scrollY,
                height: innerHeight
              })

              vi.stubGlobal('visualViewport', viewport)

              return (type: 'resize' | 'scroll', seen: Partial<Pick<VisualViewport, 'pageTop' | 'height'>>) => {
                Object.assign(viewport, seen)
                viewport.dispatchEvent(new Event(type))
              }
            }

            // Where the list starts and ends in the window
            function getEnds() {
              const {
                top,
                bottom
              } = get('popover').getBoundingClientRect()

              return [Math.round(top), Math.round(bottom)]
            }

            it.each([
              ['under', 'at the top', 'top: 40px'],
              ['under', 'in the middle', 'top: 50%'],
              ['over', 'at the bottom', 'bottom: 40px']
            ] as const)('should open it %s a field %s of the window', (side, _where, place) => {
              const { stop } = open(place)

              expect(getGaps()[side]).toBe(0)
              expect(get('popover').clientHeight).toBeGreaterThanOrEqual(100)

              stop()
            })

            it('should take it to the other side as the on-screen keyboard comes, and back as that goes', () => {
              const see = stubViewport()
              const { stop } = open('top: 200px')

              expect(getGaps().under).toBe(0)

              see('resize', {
                height: 250
              })

              expect(getGaps().over).toBe(0)

              see('resize', {
                height: innerHeight
              })

              expect(getGaps().under).toBe(0)

              stop()
              see('resize', {
                height: 250
              })

              expect(getGaps().under).toBe(0)
            })

            it('should keep a long list in what is seen beside the field, as the keyboard comes and what is seen moves', () => {
              const see = stubViewport()
              const { stop } = open('top: 200px; height: 20px; box-sizing: border-box', 'block-size: 2000px')

              expect(getEnds()).toEqual([220, innerHeight])

              see('resize', {
                height: 350
              })

              expect(getEnds()).toEqual([220, 350])

              see('resize', {
                height: 250
              })

              expect(getEnds()).toEqual([0, 200])

              see('scroll', {
                pageTop: 50
              })

              expect(getEnds()).toEqual([50, 200])

              see('scroll', {
                pageTop: 100
              })

              expect(getEnds()).toEqual([220, 350])

              stop()
            })

            it('should leave it over the field until there is as much room under it, to a pixel', () => {
              const see = stubViewport()
              const { stop } = open('top: 200px; height: 20px; box-sizing: border-box')

              see('resize', {
                height: 250
              })
              see('scroll', {
                pageTop: 84
              })

              expect(getGaps().over).toBe(0)

              // Over it 115.3px of room, and under it 114.7px
              see('scroll', {
                pageTop: 84.7
              })

              expect(getGaps().under).toBe(0)

              stop()
            })

            it('should leave it there as the watch starts anew, which it does at a letter typed after an arrow', () => {
              const see = stubViewport()
              const { stop } = open('top: 200px; height: 20px; box-sizing: border-box')

              see('resize', {
                height: 250
              })
              see('scroll', {
                pageTop: 50
              })
              stop()

              const { stop: stopAnew } = watch()

              expect(getGaps().over).toBe(0)

              stopAnew()
            })

            it('should keep it there as the page scrolls', async () => {
              append('<div style="block-size: 3000px"></div>')

              const { stop } = open('position: absolute; top: calc(100vh - 60px); height: 20px; box-sizing: border-box', 'block-size: 2000px')

              expect(getEnds()).toEqual([0, innerHeight - 60])

              await scrollPage(innerHeight - 160)

              expect(getEnds()).toEqual([120, innerHeight])

              await scrollPage(0)
              stop()
            })

            it('should leave the height to the application, with the room to count by', () => {
              const see = stubViewport()
              const { stop } = open('top: 200px; height: 20px; box-sizing: border-box', 'block-size: 2000px')

              append('<style>.custom { inset-block: 4px; max-block-size: min(300px, var(--comboboxSizeRoom) - 8px) }</style>')
              get('popover').classList.add('custom')

              expect(getEnds()).toEqual([224, Math.min(524, innerHeight - 4)])

              see('resize', {
                height: 350
              })

              expect(getEnds()).toEqual([224, 346])

              stop()
            })

            it('should keep the room from the options, so that a scroll does not style each of them anew', () => {
              const { stop } = open('top: 200px')
              const getRoom = (element: Element) => getComputedStyle(element).getPropertyValue('--comboboxSizeRoom')

              expect(getRoom(get('popover'))).not.toBe('')
              expect(getRoom(get('popover').firstElementChild!)).toBe('')

              stop()
            })

            it.each([
              ['under', 'top: 40.3px'],
              ['over', 'bottom: 40.3px']
            ] as const)('should move one that is too wide for its place along the field, and keep it %s that', (side, place) => {
              const { stop } = open(`${place}; right: 10px; width: 100px`, 'block-size: 2000px; inline-size: 300px')
              const field = get('field').getBoundingClientRect()
              const list = get('popover').getBoundingClientRect()

              expect(getGaps()[side]).toBe(0)
              expect(list.right).toBeCloseTo(field.right)

              stop()
            })
          })

          it.each([
            ['under', 'at the top', 'top: 0'],
            ['over', 'at the bottom', 'bottom: 0']
          ] as const)('should place it %s a field %s of the window where the browser cannot, at the gap of the application', async (side, _where, place) => {
            vi.spyOn(CSS, 'supports').mockReturnValue(false)
            append(`<div id="box" style="position: fixed; ${place}; block-size: 100px; overflow: auto"><div id="page" style="block-size: 300px"></div></div>`)
            appendCombobox('')
            get('page').append(get('field'))
            get('field').style.cssText = 'margin: 50px 0 0 30px'
            get('popover').style.insetBlock = '4px'

            const { stop } = watch()
            const getPlace = () => {
              const field = get('field').getBoundingClientRect()
              const list = get('popover').getBoundingClientRect()

              return [
                list.left - field.left,
                side === 'over' ? field.top - list.bottom : list.top - field.bottom,
                Math.max(field.width - list.width, 0)
              ]
            }

            expect(getPlace()).toEqual([0, 4, 0])

            get('box').scrollTop = 30
            await drawPage()

            expect(getPlace()).toEqual([0, 4, 0])

            stop()
          })
        })
      })
    })
  })
})
