import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  cancelDialog,
  closeDialog,
  focusDialog,
  hideDialog,
  isOnBackdrop,
  showDialog
} from './dialog.ts'
import styles from './Dialog.module.css'

const TALL_PAGE = 'html::-webkit-scrollbar { width: 15px } body { height: 200vh }'

function append(html: string) {
  document.body.insertAdjacentHTML('beforeend', html)
}

function get<T extends HTMLElement = HTMLDialogElement>(id: string) {
  return document.getElementById(id) as T
}

function getScrollbar() {
  return getComputedStyle(document.documentElement).getPropertyValue('--dialogSizeScrollbar')
}

function createCancel(options?: EventInit) {
  return new Event('cancel', {
    cancelable: true,
    ...options
  })
}

describe('common', () => {
  describe('components', () => {
    describe('Dialog', () => {
      describe('dialog', () => {
        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('showDialog', () => {
          it('should show a modal dialog', () => {
            append('<dialog id="dialog"></dialog>')

            showDialog(get('dialog'))

            expect(get('dialog').matches(':modal')).toBe(true)
          })

          it('should keep the room of the scrollbar that goes', () => {
            append(`
              <style>${TALL_PAGE}</style>
              <div id="content"></div>
              <dialog id="outer" class="${styles.root}"></dialog>
              <dialog id="inner" class="${styles.root}"></dialog>
            `)

            const { width } = get('content').getBoundingClientRect()

            showDialog(get('outer'))

            expect(getScrollbar()).toBe('15px')
            expect(get('content').getBoundingClientRect().width).toBe(width)

            showDialog(get('inner'))
            closeDialog(get('inner'))

            expect(getScrollbar()).toBe('15px')

            closeDialog(get('outer'))

            expect(getScrollbar()).toBe('')
            expect(get('content').getBoundingClientRect().width).toBe(width)
          })

          it('should keep none when the page keeps the room of the scrollbar itself', () => {
            append(`
              <style>${TALL_PAGE} html { scrollbar-gutter: stable }</style>
              <div id="content"></div>
              <dialog id="dialog" class="${styles.root}"></dialog>
            `)

            const { width } = get('content').getBoundingClientRect()

            showDialog(get('dialog'))

            expect(getScrollbar()).toBe('0px')
            expect(get('content').getBoundingClientRect().width).toBe(width)
          })

          it('should leave no width of the scrollbar when the browser closes the dialog on its own', () => {
            append(`
              <style>${TALL_PAGE}</style>
              <dialog id="dialog" class="${styles.root}"></dialog>
            `)

            showDialog(get('dialog'))
            get('dialog').close()

            expect(getScrollbar()).toBe('')
          })
        })

        describe('closeDialog', () => {
          it('should give focus back to the opener', () => {
            append('<button id="opener"></button><dialog id="dialog"></dialog>')
            get('opener').focus()

            showDialog(get('dialog'))
            closeDialog(get('dialog'))

            expect(get('opener')).toHaveFocus()
          })

          it('should give it back to the page when the outer of two dialogs closes first', () => {
            append(`
              <button id="opener"></button>
              <dialog id="outer"><button></button></dialog>
              <dialog id="inner"><button></button></dialog>
            `)
            get('opener').focus()
            showDialog(get('outer'))
            showDialog(get('inner'))

            closeDialog(get('outer'))
            closeDialog(get('inner'))

            expect(get('opener')).toHaveFocus()
          })

          it('should give it back to the page after a dialog that took the place of another', () => {
            append(`
              <button id="opener"></button>
              <dialog id="first"><button></button></dialog>
              <dialog id="second"><button></button></dialog>
            `)
            get('opener').focus()
            showDialog(get('first'))
            showDialog(get('second'))
            closeDialog(get('first'))
            get('first').remove()

            expect(get('second')).toContainElement(document.activeElement as HTMLElement)

            closeDialog(get('second'))

            expect(get('opener')).toHaveFocus()
          })

          it('should give it back to the page after two dialogs that opened each other', () => {
            append(`
              <button id="opener"></button>
              <dialog id="first"><button></button></dialog>
              <dialog id="second"><button></button></dialog>
            `)
            get('opener').focus()
            showDialog(get('first'))
            showDialog(get('second'))
            closeDialog(get('first'))
            showDialog(get('first'))

            closeDialog(get('second'))
            closeDialog(get('first'))

            expect(get('opener')).toHaveFocus()
          })
        })

        describe('hideDialog', () => {
          const STYLES = `
            <style>
              dialog,
              dialog::backdrop,
              dialog p {
                transition: opacity 100ms;
              }

              dialog.late::backdrop {
                transition-duration: 200ms;
              }

              dialog[data-hiding],
              dialog[data-hiding]::backdrop,
              dialog[data-hiding] p {
                opacity: 0;
              }

              @keyframes spin {
                to {
                  rotate: 1turn;
                }
              }

              dialog i {
                animation: spin 1s infinite;
              }
            </style>
          `

          function closed(dialog: HTMLDialogElement) {
            return new Promise((resolve) => {
              dialog.addEventListener('close', resolve, {
                once: true
              })
            })
          }

          it('should close at once when nothing runs', () => {
            append('<dialog id="dialog"></dialog>')
            showDialog(get('dialog'))

            hideDialog(get('dialog'))

            expect(get('dialog').open).toBe(false)
            expect(get('dialog')).not.toHaveAttribute('data-hiding')
          })

          it('should stay a modal until its transitions have run', async () => {
            append(`${STYLES}<dialog id="dialog"></dialog>`)
            showDialog(get('dialog'))

            hideDialog(get('dialog'))

            expect(get('dialog')).toHaveAttribute('data-hiding')
            expect(get('dialog').matches(':modal')).toBe(true)

            await closed(get('dialog'))

            expect(get('dialog').open).toBe(false)
            expect(get('dialog')).not.toHaveAttribute('data-hiding')
          })

          it('should not come back once it has left, whatever the transitions of the application', async () => {
            append(`
              <style>.all { transition: all 100ms allow-discrete } .all[data-hiding] { opacity: 0 }</style>
              <dialog id="dialog" class="${styles.root} all"></dialog>
            `)

            const dialog = get('dialog')

            showDialog(dialog)
            hideDialog(dialog)
            await closed(dialog)

            expect(getComputedStyle(dialog).display).toBe('none')
          })

          it('should wait for its backdrop', async () => {
            append(`${STYLES}<dialog id="dialog" class="late"></dialog>`)
            showDialog(get('dialog'))

            const start = performance.now()

            hideDialog(get('dialog'))
            await closed(get('dialog'))

            expect(performance.now() - start).toBeGreaterThan(180)
          })

          it('should not wait for what ran before', async () => {
            append(`${STYLES}<dialog id="dialog"><p></p><i>*</i></dialog>`)
            showDialog(get('dialog'))

            hideDialog(get('dialog'))
            await closed(get('dialog'))

            expect(get('dialog').open).toBe(false)
          })

          it('should refuse a press on its way out', () => {
            const onClick = vi.fn()

            append(`${STYLES}<dialog id="dialog"><button id="button"></button></dialog>`)
            get('button').addEventListener('click', onClick)
            showDialog(get('dialog'))

            get('button').click()
            hideDialog(get('dialog'))
            get('button').click()

            expect(onClick).toHaveBeenCalledOnce()

            showDialog(get('dialog'))
            get('button').click()

            expect(onClick).toHaveBeenCalledTimes(2)
          })

          it('should turn back when it is shown again', async () => {
            append(`${STYLES}<dialog id="dialog"></dialog>`)
            showDialog(get('dialog'))

            hideDialog(get('dialog'))
            await new Promise(resolve => setTimeout(resolve, 50))
            showDialog(get('dialog'))

            expect(get('dialog')).not.toHaveAttribute('data-hiding')

            await new Promise(resolve => setTimeout(resolve, 150))

            expect(get('dialog').open).toBe(true)
          })
        })

        describe('cancelDialog', () => {
          it('should hide the dialog and tell its owner', () => {
            const handler = vi.fn()

            append('<dialog id="dialog"></dialog>')

            const dialog = get('dialog')

            dialog.addEventListener('cancel', event => cancelDialog(dialog, event, false, handler))
            showDialog(dialog)
            dialog.dispatchEvent(createCancel())

            expect(handler).toHaveBeenCalledOnce()
            expect(dialog.open).toBe(false)
          })

          it('should keep it when its owner prevents that', () => {
            append('<dialog id="dialog"></dialog>')

            const dialog = get('dialog')

            dialog.addEventListener('cancel', event => cancelDialog(dialog, event, false, e => e.preventDefault()))
            showDialog(dialog)
            dialog.dispatchEvent(createCancel())

            expect(dialog.open).toBe(true)
          })

          it('should keep one that refuses, and not tell its owner', () => {
            const handler = vi.fn()

            append('<dialog id="dialog"></dialog>')

            const dialog = get('dialog')
            const event = createCancel()

            dialog.addEventListener('cancel', event => cancelDialog(dialog, event, true, handler))
            showDialog(dialog)
            dialog.dispatchEvent(event)

            expect(event.defaultPrevented).toBe(true)
            expect(handler).not.toHaveBeenCalled()
            expect(dialog.open).toBe(true)
          })

          it('should leave alone the cancel of a file input inside', () => {
            const handler = vi.fn()

            append('<dialog id="dialog"><input id="file" type="file"/></dialog>')

            const dialog = get('dialog')

            dialog.addEventListener('cancel', event => cancelDialog(dialog, event, false, handler))
            showDialog(dialog)
            get('file').dispatchEvent(createCancel({
              bubbles: true
            }))

            expect(handler).not.toHaveBeenCalled()
            expect(dialog.open).toBe(true)
          })
        })

        describe('focusDialog', () => {
          // The contents of a component come once it is open
          function show(contents: string) {
            append('<dialog id="dialog"></dialog>')
            showDialog(get('dialog'))
            get('dialog').innerHTML = contents
          }

          it('should focus the first control that takes it', () => {
            show(`
              <h2 tabindex="-1"></h2>
              <button disabled></button>
              <button hidden></button>
              <button id="first"></button>
              <button></button>
            `)

            focusDialog(get('dialog'))

            expect(get('first')).toHaveFocus()
          })

          it('should leave focus where the contents took it', () => {
            show('<button></button><button id="second"></button>')
            get('second').focus()

            focusDialog(get('dialog'))

            expect(get('second')).toHaveFocus()
          })

          it('should focus the checked radio of a group', () => {
            show(`
              <input type="radio" name="kind">
              <input id="checked" type="radio" name="kind" checked>
            `)

            focusDialog(get('dialog'))

            expect(get('checked')).toHaveFocus()
          })

          it('should focus the first radio of a group when none is checked', () => {
            show(`
              <input id="first" type="radio" name="kind">
              <input type="radio" name="kind">
            `)

            focusDialog(get('dialog'))

            expect(get('first')).toHaveFocus()
          })

          it('should leave focus on the dialog under a finger', () => {
            vi.stubGlobal('matchMedia', (query: string) => ({
              matches: query === '(pointer: coarse)'
            }))
            show('<input>')

            focusDialog(get('dialog'))
            vi.unstubAllGlobals()

            expect(get('dialog')).toHaveFocus()
          })

          it('should wait for what takes the place of a busy part', async () => {
            show('<p id="part" aria-busy="true"></p><input>')

            focusDialog(get('dialog'))

            expect(get('dialog')).toHaveFocus()

            get('part').outerHTML = '<p id="part" aria-busy="true"></p>'
            await Promise.resolve()

            expect(get('dialog')).toHaveFocus()

            get('part').outerHTML = '<input id="first">'
            await Promise.resolve()

            expect(get('first')).toHaveFocus()
          })

          it('should wait for a part to be busy no more', async () => {
            show('<div id="part" aria-busy="true"><input id="first"></div>')

            focusDialog(get('dialog'))

            expect(get('dialog')).toHaveFocus()

            get('part').ariaBusy = 'false'
            await Promise.resolve()

            expect(get('first')).toHaveFocus()
          })

          it('should leave focus where it has moved while it waited', async () => {
            show('<p id="part" aria-busy="true"></p><input id="second">')

            focusDialog(get('dialog'))
            get('second').focus()
            get('part').outerHTML = '<input>'
            await Promise.resolve()

            expect(get('second')).toHaveFocus()
          })
        })

        describe('isOnBackdrop', () => {
          it('should tell a press outside the dialog from one on its own edge and one inside', () => {
            append('<dialog id="dialog"><button id="button"></button></dialog>')
            showDialog(get('dialog'))

            const {
              left,
              top
            } = get('dialog').getBoundingClientRect()
            const press = (target: HTMLElement, clientX: number, clientY: number) => isOnBackdrop(get('dialog'), {
              target,
              clientX,
              clientY
            })

            expect(press(get('dialog'), left - 1, top + 1)).toBe(true)
            expect(press(get('dialog'), left + 1, top - 1)).toBe(true)
            expect(press(get('dialog'), left + 1, top + 1)).toBe(false)
            // Enter on a button gives a press with no place
            expect(press(get('button'), 0, 0)).toBe(false)
          })
        })
      })
    })
  })
})
