import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  drawPage,
  get
} from '../../page.mock.ts'
import {
  pressToolbarKey,
  watchToolbar
} from './toolbar.ts'

const TOOLS = `
  <button id="bold">Bold</button>
  <button id="italic">Italic</button>
  <a id="help" href="#help">Help</a>
  <label><input id="grid" type="checkbox"> Grid</label>
`

describe('common', () => {
  describe('components', () => {
    describe('Toolbar', () => {
      describe('toolbar', () => {
        let stop = () => { /* None yet */ }

        // The tools between two buttons of the page
        function appendToolbar(tools = TOOLS, attributes = '') {
          append(`
            <button id="before">Before</button>
            <div id="toolbar" role="toolbar" tabindex="-1" ${attributes}>${tools}</div>
            <button id="after">After</button>
          `)
          get('toolbar').addEventListener('keydown', pressToolbarKey)
          stop = watchToolbar(get('toolbar'))
        }

        afterEach(() => {
          stop()
          document.body.replaceChildren()
        })

        describe('pressToolbarKey', () => {
          it('should go from tool to tool and round', async () => {
            appendToolbar()
            get('italic').focus()

            for (const [key, id] of [
              ['ArrowRight', 'help'],
              ['ArrowRight', 'grid'],
              ['ArrowRight', 'bold'],
              ['ArrowLeft', 'grid'],
              ['Home', 'bold'],
              ['End', 'grid']
            ]) {
              await userEvent.keyboard(`{${key}}`)

              expect(get(id)).toHaveFocus()
            }
          })

          it('should go up and down in a column', async () => {
            appendToolbar(TOOLS, 'aria-orientation="vertical"')
            get('bold').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('bold')).toHaveFocus()

            await userEvent.keyboard('{ArrowDown}')

            expect(get('italic')).toHaveFocus()
          })

          it('should pass over a tool that is disabled or hidden', async () => {
            appendToolbar(`
              <button id="bold">Bold</button>
              <button disabled>Italic</button>
              <fieldset disabled><button>Quote</button></fieldset>
              <span style="display: none"><button>Table</button></span>
              <button style="visibility: hidden">Photo</button>
              <a id="help" href="#help">Help</a>
            `)
            get('bold').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('help')).toHaveFocus()
          })

          it('should pass over what takes the arrows itself, and leave them to it', async () => {
            appendToolbar(`
              <button id="out">Zoom out</button>
              <input id="zoom" type="range" value="50">
              <button id="in">Zoom in</button>
            `)
            get('out').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('in')).toHaveFocus()

            get('zoom').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('zoom')).toHaveFocus()
            expect(get('zoom')).toHaveValue('51')
          })

          it('should pass over what a tool has opened over the page', async () => {
            appendToolbar(`
              <button id="style">Style</button>
              <div id="menu" role="menu" popover="manual">
                <button id="heading" role="menuitem">Heading</button>
              </div>
              <button id="bold">Bold</button>
            `)
            get('menu').showPopover()
            get('style').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('bold')).toHaveFocus()

            get('heading').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('heading')).toHaveFocus()
          })
        })

        describe('watchToolbar', () => {
          // Where Tab stops, from the button before the toolbar to the one after it
          async function getStops() {
            const stops: string[] = []

            get('before').focus()

            while (document.activeElement !== get('after')) {
              await userEvent.tab()
              stops.push(document.activeElement!.id)
            }

            return stops.slice(0, -1)
          }

          it('should make one stop of the tools: the first, and then the last one in focus', async () => {
            appendToolbar()

            expect(await getStops()).toEqual(['bold'])

            get('help').focus()

            expect(await getStops()).toEqual(['help'])

            await userEvent.tab({
              shift: true
            })

            expect(get('help')).toHaveFocus()

            await userEvent.tab({
              shift: true
            })

            expect(get('before')).toHaveFocus()
          })

          it('should start with the tool that has focus already', async () => {
            appendToolbar()
            stop()
            get('help').focus()
            stop = watchToolbar(get('toolbar'))

            expect(await getStops()).toEqual(['help'])
          })

          it('should leave a stop of its own to what takes the arrows itself', async () => {
            appendToolbar(`
              <select id="style"><option>Heading</option></select>
              <button id="bold">Bold</button>
              <input id="search">
              <button id="help">Help</button>
              <div role="tablist">
                <button id="notes" role="tab" tabindex="0">Notes</button>
                <button id="photos" role="tab" tabindex="-1">Photos</button>
              </div>
            `)

            expect(await getStops()).toEqual(['style', 'bold', 'search', 'notes'])

            get('notes').focus()

            expect(await getStops()).toEqual(['style', 'bold', 'search', 'notes'])
          })

          it('should stop at the one in place of a tool that is gone, disabled or hidden since', async () => {
            appendToolbar()
            get('help').focus()
            get('before').focus()
            get('help').remove()

            expect(await getStops()).toEqual(['grid'])

            get('grid').style.visibility = 'hidden'

            expect(await getStops()).toEqual(['italic'])

            get<HTMLButtonElement>('italic').disabled = true

            expect(await getStops()).toEqual(['bold'])
          })

          it('should stop at a tool that has come', async () => {
            appendToolbar('')

            expect(await getStops()).toEqual([])

            get('toolbar').innerHTML = TOOLS

            expect(await getStops()).toEqual(['bold'])
          })

          it('should leave Tab alone once it is stopped', async () => {
            appendToolbar()
            stop()

            expect(await getStops()).toEqual(['bold', 'italic', 'help', 'grid'])
          })

          describe('as the tool in focus goes', () => {
            beforeEach(() => {
              appendToolbar()
              get('italic').focus()
            })

            it('should give focus to the one after it when it is disabled', async () => {
              get<HTMLButtonElement>('italic').disabled = true
              await drawPage()

              expect(get('help')).toHaveFocus()
            })

            it('should give focus to the one that comes in its place', async () => {
              get('italic').outerHTML = '<button id="quote">Quote</button>'
              await drawPage()

              expect(get('quote')).toHaveFocus()
            })

            it('should give focus to the one in its place as others come before it', async () => {
              get('bold').insertAdjacentHTML('beforebegin', '<button>Undo</button><button>Redo</button>')
              get('italic').outerHTML = '<button id="quote">Quote</button>'
              await drawPage()

              expect(get('quote')).toHaveFocus()
            })

            it('should give focus to the one after it as those before it go too', async () => {
              get('grid').insertAdjacentHTML('afterend', '<button id="split">Split</button><button>Crop</button>')
              get('grid').focus()
              get('italic').remove()
              get('help').remove()
              get('grid').remove()
              await drawPage()

              expect(get('split')).toHaveFocus()
            })

            it('should give focus to the one of the same number as all of them are made anew', async () => {
              get('toolbar').innerHTML = TOOLS
              await drawPage()

              expect(get('italic')).toHaveFocus()
            })

            it('should give focus to the one before it when it was the last', async () => {
              get('grid').focus()
              get('grid').parentElement!.hidden = true
              await drawPage()

              expect(get('help')).toHaveFocus()
            })

            it('should leave focus where a person has taken it', async () => {
              get('after').focus()
              get('italic').remove()
              await drawPage()

              expect(get('after')).toHaveFocus()
            })

            it('should leave focus on a tool as others go', async () => {
              get('bold').remove()
              await drawPage()

              expect(get('italic')).toHaveFocus()
            })
          })
        })
      })
    })
  })
})
