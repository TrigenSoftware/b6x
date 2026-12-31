import {
  afterEach,
  describe,
  expect,
  it
} from 'vitest'
import {
  append,
  get
} from '@b6x/test/page'

const stylesheets = import.meta.glob<Record<string, string>>(['./*/*.module.css', '../*.module.css'], {
  eager: true,
  import: 'default'
})

describe('common', () => {
  describe('components', () => {
    describe('styles', () => {
      afterEach(() => {
        document.body.replaceChildren()
      })

      it.each(Object.entries(stylesheets))('should let `hidden` hide each class of %s', (_path, classes) => {
        for (const name of Object.values(classes)) {
          append(`<div class="${name}" hidden></div>`)
        }

        for (const element of document.body.children) {
          expect(getComputedStyle(element).display).toBe('none')
        }
      })

      it.each(['Dialog', 'Popover', 'Toaster', 'Tooltip'])('should leave the rows of a %s that is a grid as high as they are', (name) => {
        const { root } = stylesheets[`./${name}/${name}.module.css`]

        // As in Safari before 27, for which that is as high as the window whatever stands in it
        append(`
          <div class="${root}" style="display: grid; height: 300px">
            <div id="row"><div style="height: 20px"></div></div>
          </div>
        `)

        expect(get('row').offsetHeight).toBe(20)
      })

      it('should draw no ring round a Popover itself, but for one that is a stop of Tab', () => {
        const { root } = stylesheets['./Popover/Popover.module.css']

        append(`<div id="popover" class="${root}" popover="manual" tabindex="-1"></div>`)

        const popover = get('popover')

        popover.showPopover()
        popover.focus()

        expect(popover.matches(':focus-visible')).toBe(true)
        expect(getComputedStyle(popover).outlineStyle).toBe('none')

        popover.tabIndex = 0

        expect(getComputedStyle(popover).outlineStyle).toBe('auto')
      })

      it('should let `hidden` hide a group in a list of items', () => {
        const { list } = stylesheets['../items.module.css']

        append(`<div class="${list}"><div id="group" role="group" hidden></div></div>`)

        expect(getComputedStyle(get('group')).display).toBe('none')
      })

      it('should not shrink what is in a list of items when that is lower', () => {
        const { list } = stylesheets['../items.module.css']

        append(`
          <div class="${list}" style="max-height: 50px">
            <div id="item" style="min-height: 10px">
              <div style="height: 100px"></div>
            </div>
          </div>
        `)

        expect(get('item').offsetHeight).toBe(100)
      })

      it.each(['Button', 'InputGroup'])('should keep words alone in a slot of %s in a block, or Firefox runs them together with the next ones in a name', (name) => {
        const { root } = stylesheets[`./${name}/${name}.module.css`]

        append(`
          <div class="${root}">
            <span id="words" data-part="start">3</span>
            <span id="element" data-part="end"><b>3</b></span>
          </div>
        `)

        expect(getComputedStyle(get('words')).display).toBe('block')
        expect(getComputedStyle(get('element')).display).toBe('flex')
      })

      it('should let a press on what opens over the page from a slot of InputGroup, and through an icon', () => {
        const { root } = stylesheets['./InputGroup/InputGroup.module.css']

        append(`
          <div class="${root}">
            <span data-part="end">
              <i id="icon">i</i>
              <dialog><i id="dialog">Dialog</i></dialog>
              <div popover><i id="popover">Popover</i></div>
            </span>
          </div>
        `)

        expect(['icon', 'dialog', 'popover'].map(id => getComputedStyle(get(id)).pointerEvents))
          .toEqual(['none', 'auto', 'auto'])
      })

      it('should let no mouse on a Tooltip on its way out, in a slot of InputGroup too', () => {
        const { root: group } = stylesheets['./InputGroup/InputGroup.module.css']
        const { root: tooltip } = stylesheets['./Tooltip/Tooltip.module.css']
        const styles = [...document.querySelectorAll('style')]

        // Of two rules at the same specificity the one of the group would win
        document.head.append(styles.find(({ textContent }) => textContent.includes(group))!)
        append(`
          <div class="${group}">
            <span data-part="end">
              <div id="tooltip" class="${tooltip}" popover="manual" data-hiding>Clear</div>
            </span>
          </div>
        `)

        expect(getComputedStyle(get('tooltip')).pointerEvents).toBe('none')
      })

      it.each(['Button', 'InputGroup'])('should centre what is in a slot of %s when that is lower', (name) => {
        const { root } = stylesheets[`./${name}/${name}.module.css`]

        append(`
          <div class="${root}">
            <span data-part="start" style="height: 100px">3</span>
            <span data-part="end" style="height: 100px"><b style="height: 20px">3</b></span>
          </div>
        `)

        for (const slot of document.querySelectorAll('[data-part]')) {
          const { top } = slot.getBoundingClientRect()
          const contents = document.createRange()

          contents.selectNodeContents(slot)

          const { y, height } = contents.getBoundingClientRect()

          // A line of words stands on a whole pixel
          expect(Math.abs(y + height / 2 - top - 50)).toBeLessThan(1)
        }
      })
    })
  })
})
