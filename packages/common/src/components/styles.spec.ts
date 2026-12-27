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
    })
  })
})
