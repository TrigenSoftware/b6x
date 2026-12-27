import {
  afterEach,
  describe,
  expect,
  it
} from 'vitest'
import {
  append,
  get
} from '../page.mock.ts'

const stylesheets = import.meta.glob<Record<string, string>>('./*/*.module.css', {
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

      it.each(['Combobox', 'Menu'])('should let `hidden` hide a group in the list of a %s', (name) => {
        const { list } = stylesheets[`./${name}/${name}.module.css`]

        append(`<div class="${list}"><div id="group" role="group" hidden></div></div>`)

        expect(getComputedStyle(get('group')).display).toBe('none')
      })

      it.each(['Combobox', 'Menu'])('should not shrink what is in the list of a %s when that is lower', (name) => {
        const { list } = stylesheets[`./${name}/${name}.module.css`]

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
