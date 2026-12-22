import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { stubFinger } from '../../focus.mock.ts'
import {
  cancelDialog,
  closeDialog,
  focusDialog,
  hideDialog,
  isOnBackdrop,
  showDialog,
  watchPull
} from './dialog.ts'
import styles from './Dialog.module.css'

const TALL_PAGE = 'html::-webkit-scrollbar { width: 15px } body { height: 200vh }'
// It stands at 1000 as a dialog with a field opens, and the on-screen keyboard moves it to 1400
const LONG_PAGE = '<style>body { height: 5000px }</style>'

function append(html: string) {
  document.body.insertAdjacentHTML('beforeend', html)
}

function get<T extends HTMLElement = HTMLDialogElement>(id: string) {
  return document.getElementById(id) as T
}

function closed(dialog: HTMLDialogElement) {
  return new Promise((resolve) => {
    dialog.addEventListener('close', resolve, {
      once: true
    })
  })
}

function getScrollbar() {
  return getComputedStyle(document.documentElement).getPropertyValue('--dialogSizeScrollbar')
}

// Fingers on an element, so many pixels down and so long after a second of the page
function touch(target: Element, type: string, time: number, ...fingers: [y: number, x?: number][]) {
  const event = new TouchEvent(type, {
    bubbles: true,
    cancelable: true,
    touches: fingers.map(([clientY, clientX = 0], identifier) => new Touch({
      identifier,
      target,
      clientX,
      clientY
    }))
  })

  Object.defineProperty(event, 'timeStamp', {
    value: 1000 + time
  })
  target.dispatchEvent(event)

  return event
}

// By the application, or by the browser and a finger while the on-screen keyboard is up
async function scrollPage(top: number) {
  scrollTo({
    top,
    behavior: 'instant'
  })

  // The event of it comes with the next frame, and one of the page before may too
  for (let frame = 0; frame < 2; frame++) {
    await new Promise(requestAnimationFrame)
  }
}

// It takes a part of the window
function raiseKeyboard() {
  vi.stubGlobal('visualViewport', {
    height: innerHeight - 300
  })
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
          vi.unstubAllGlobals()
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

          it('should leave nothing on the page when no scrollbar goes', () => {
            append(`<dialog id="dialog" class="${styles.root}"></dialog>`)
            document.documentElement.style.setProperty('--dialogSizeScrollbarMeasured', '15px')

            showDialog(get('dialog'))

            expect(getScrollbar()).toBe('0px')
            expect(document.documentElement.style).toHaveLength(0)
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

          it('should start focus on the first control of a dialog that comes back', () => {
            append('<dialog id="dialog"><input id="field"></dialog>')

            showDialog(get('dialog'))

            expect(get('field')).toHaveFocus()
          })

          it('should start it on the dialog itself under a finger', () => {
            stubFinger()
            append('<dialog id="dialog"><input id="field"></dialog>')

            showDialog(get('dialog'))

            expect(get('dialog')).toHaveFocus()
          })

          it('should put back a page moved by the on-screen keyboard before a dialog that the browser closes says so', async () => {
            const onClose = vi.fn(() => scrollY)

            append(`${LONG_PAGE}<dialog id="dialog"><input id="field"></dialog>`)
            get('dialog').addEventListener('close', onClose)
            await scrollPage(1000)
            showDialog(get('dialog'))
            get('field').focus()
            raiseKeyboard()
            await scrollPage(1400)

            get('dialog').close()
            await closed(get('dialog'))

            expect(onClose).toHaveReturnedWith(1000)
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

          it('should give it back to a field', () => {
            append('<input id="opener"><dialog id="dialog"></dialog>')
            get('opener').focus()

            showDialog(get('dialog'))
            closeDialog(get('dialog'))

            expect(get('opener')).toHaveFocus()
          })

          describe('under a finger', () => {
            beforeEach(stubFinger)

            // On an iPhone focus opens the list of a select and the picker of a date or a color too
            it.each([
              '<input id="opener">',
              '<textarea id="opener"></textarea>',
              '<p id="opener" contenteditable></p>',
              '<select id="opener"></select>',
              '<input id="opener" type="date">',
              '<input id="opener" type="color">'
            ])('should not give it back to a field: %s', (field) => {
              const onFocus = vi.fn()

              append(`${field}<dialog id="dialog"></dialog>`)
              get('opener').focus()
              get('opener').addEventListener('focus', onFocus)

              showDialog(get('dialog'))
              closeDialog(get('dialog'))

              expect(onFocus).not.toHaveBeenCalled()
              expect(document.body).toHaveFocus()
            })

            it.each([
              '<button id="opener"></button>',
              '<input id="opener" type="checkbox">',
              '<input id="opener" readonly>'
            ])('should give it back, and once, to what raises no keyboard: %s', (control) => {
              const onFocus = vi.fn()

              append(`${control}<dialog id="dialog"></dialog>`)
              get('opener').focus()
              get('opener').addEventListener('focus', onFocus)

              showDialog(get('dialog'))
              closeDialog(get('dialog'))

              expect(onFocus).toHaveBeenCalledOnce()
              expect(get('opener')).toHaveFocus()
            })

            it('should give it to the dialog around the field', () => {
              const onFocus = vi.fn()

              append('<dialog id="outer"><input id="field"><dialog id="inner"></dialog></dialog>')
              showDialog(get('outer'))
              get('field').focus()
              get('field').addEventListener('focus', onFocus)

              showDialog(get('inner'))
              closeDialog(get('inner'))

              expect(onFocus).not.toHaveBeenCalled()
              expect(get('outer')).toHaveFocus()
            })

            it('should give it there too when the browser closes the dialog on its own', () => {
              const onFocus = vi.fn()

              append('<dialog id="outer"><input id="field"><dialog id="inner"></dialog></dialog>')
              showDialog(get('outer'))
              get('field').focus()
              get('field').addEventListener('focus', onFocus)

              showDialog(get('inner'))
              get('inner').close()

              expect(onFocus).not.toHaveBeenCalled()
              expect(get('outer')).toHaveFocus()
            })
          })

          it('should put back at once a page that the on-screen keyboard has moved', async () => {
            append(`${LONG_PAGE}<dialog id="dialog"><input id="field"></dialog>`)
            await scrollPage(1000)
            showDialog(get('dialog'))
            get('field').focus()
            raiseKeyboard()
            await scrollPage(1400)

            closeDialog(get('dialog'))

            expect(scrollY).toBe(1000)
          })

          it('should leave the page where the application has scrolled it', async () => {
            append(`${LONG_PAGE}<dialog id="dialog"><input id="field"></dialog>`)
            await scrollPage(1000)
            showDialog(get('dialog'))
            get('field').focus()
            raiseKeyboard()
            await scrollPage(1400)

            scrollTo(0, 0)
            closeDialog(get('dialog'))
            await closed(get('dialog'))

            expect(scrollY).toBe(0)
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

          describe('on-screen keyboard', () => {
            async function showWithField(top = 1000) {
              append(`${STYLES}${LONG_PAGE}<dialog id="dialog" class="${styles.root}"><input id="field"><button id="button"></button></dialog>`)
              await scrollPage(top)
              showDialog(get('dialog'))
            }

            it('should put back the page it has moved, as the dialog starts to leave', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)

              hideDialog(get('dialog'))

              expect(get('dialog').open).toBe(true)
              expect(scrollY).toBe(1000)
            })

            it('should put it back after a finger has moved it further, and after the keyboard has gone', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)
              await scrollPage(600)
              get('button').focus()
              vi.unstubAllGlobals()

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should put it back when it has moved for one field after another', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)
              get('button').focus()
              get('field').focus()
              await scrollPage(1500)

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should put it back where the application has scrolled it since the dialog opened', async () => {
              await showWithField(0)
              await scrollPage(1000)
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should put it back at once when the page scrolls smoothly', async () => {
              await showWithField()
              append('<style>html { scroll-behavior: smooth }</style>')
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            // Safari refuses to scroll a page that is both locked and zoomed in, and it zooms in for a
            // field with words of less than 16 px
            it('should put it back as the dialog closes when it could not be as the dialog started to leave', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)
              hideDialog(get('dialog'))
              await scrollPage(1400)

              await closed(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should put it back with the last of the dialogs', async () => {
              await showWithField()
              append(`<dialog id="question" class="${styles.root}"></dialog>`)
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)
              showDialog(get('question'))
              hideDialog(get('question'))

              expect(scrollY).toBe(1400)

              await closed(get('question'))
              await scrollPage(1500)
              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should put it back after a dialog that takes the place of another', async () => {
              await showWithField()
              append(`<dialog id="next" class="${styles.root}"><input id="code"></dialog>`)
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)
              hideDialog(get('dialog'))
              showDialog(get('next'))
              get('code').focus()
              await scrollPage(1500)

              hideDialog(get('next'))

              expect(scrollY).toBe(1000)
            })

            it('should put it back after a dialog that has turned back', async () => {
              await showWithField()
              hideDialog(get('dialog'))
              showDialog(get('dialog'))
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should leave together with the dialog, as Safari would move the page again for a field in focus', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()

              hideDialog(get('dialog'))

              expect(get('dialog').open).toBe(true)
              expect(get('dialog')).toHaveFocus()
            })

            it('should leave focus in a field without it', async () => {
              await showWithField()
              get('field').focus()

              hideDialog(get('dialog'))

              expect(get('field')).toHaveFocus()
            })

            it('should leave the page where the application has scrolled it', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)

              scrollTo(0, 2500)
              hideDialog(get('dialog'))

              expect(scrollY).toBe(2500)
            })

            it('should leave it where the application scrolls it on the way out', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)

              hideDialog(get('dialog'))
              await scrollPage(0)
              await closed(get('dialog'))

              expect(scrollY).toBe(0)
            })

            it('should let the application scroll it smoothly when the keyboard has not moved it', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              get('button').focus()

              scrollTo({
                top: 1500,
                behavior: 'smooth'
              })
              hideDialog(get('dialog'))
              await vi.waitFor(() => expect(scrollY).toBe(1500), 3000)
            })

            it('should leave alone a page scrolled without it', async () => {
              await showWithField()
              get('field').focus()
              await scrollPage(1200)

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1200)
            })

            it('should not be taken for a height that the browser rounds', async () => {
              await showWithField()
              get('field').focus()
              vi.stubGlobal('visualViewport', {
                height: innerHeight - 0.5
              })
              await scrollPage(1200)

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1200)
              expect(get('field')).toHaveFocus()
            })

            it('should leave alone a page whose own field has raised it', async () => {
              raiseKeyboard()
              await showWithField()

              hideDialog(get('dialog'))

              expect(scrollY).toBe(1000)
            })

            it('should leave alone the page of the next dialog', async () => {
              await showWithField()
              get('field').focus()
              raiseKeyboard()
              await scrollPage(1400)
              hideDialog(get('dialog'))
              await closed(get('dialog'))
              vi.unstubAllGlobals()
              await scrollPage(1400)

              showDialog(get('dialog'))
              hideDialog(get('dialog'))

              expect(scrollY).toBe(1400)
            })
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
            stubFinger()
            show('<input>')

            focusDialog(get('dialog'))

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

        describe('watchPull', () => {
          // A dialog 300 pixels high, which hears when it is asked to close
          function show(contents = '') {
            const onCancel = vi.fn((event: Event) => event.preventDefault())

            append(`
              <dialog id="dialog" style="block-size: 300px; padding: 0; border: 0">
                <div id="handle" style="block-size: 4px"></div>
                <p id="text">Basil</p>
                ${contents}
              </dialog>
            `)
            showDialog(get('dialog'))
            get('dialog').addEventListener('cancel', onCancel)

            return {
              onCancel,
              stop: watchPull(get('handle'))
            }
          }

          // How far down a finger has the dialog that goes 40 pixels down
          function pull(target: Element) {
            touch(target, 'touchstart', 0, [0])

            const { defaultPrevented } = touch(target, 'touchmove', 16, [40])

            return defaultPrevented ? get('dialog').style.translate : undefined
          }

          it('should follow a finger down and back', () => {
            show()

            expect(pull(get('text'))).toBe('0px 40px')

            touch(get('text'), 'touchmove', 32, [90])

            expect(get('dialog').style.translate).toBe('0px 90px')

            touch(get('text'), 'touchmove', 48, [-10])

            expect(get('dialog').style.translate).toBe('0px')
          })

          it('should follow a finger that comes down after it has gone up', () => {
            show()
            touch(get('text'), 'touchstart', 0, [0])

            expect(touch(get('text'), 'touchmove', 16, [-30]).defaultPrevented).toBe(false)

            touch(get('text'), 'touchmove', 32, [40])

            expect(get('dialog').style.translate).toBe('0px 40px')
          })

          it('should be on a layer of its own while it is pulled', () => {
            show()
            pull(get('text'))

            expect(get('dialog').style.willChange).toBe('translate')

            touch(get('text'), 'touchend', 500)

            expect(get('dialog').style.willChange).toBe('')
          })

          it('should keep up with the finger whatever the transition of the application', () => {
            show()
            append('<style>#dialog { transition: translate 1s }</style>')
            pull(get('text'))

            expect(getComputedStyle(get('dialog')).translate).toBe('0px 40px')
          })

          it('should ask to close when it is let go of far down', () => {
            const { onCancel } = show()

            pull(get('text'))
            touch(get('text'), 'touchmove', 500, [110])
            touch(get('text'), 'touchend', 1000)

            expect(onCancel).toHaveBeenCalledOnce()
            expect(get('dialog').style.translate).toBe('')
          })

          it('should ask to close at a flick', () => {
            const { onCancel } = show()

            pull(get('text'))
            touch(get('text'), 'touchend', 24)

            expect(onCancel).toHaveBeenCalledOnce()
          })

          it('should ask to close at a flick on a phone that draws few frames', () => {
            const { onCancel } = show()

            touch(get('text'), 'touchstart', 0, [0])
            touch(get('text'), 'touchmove', 50, [20])
            touch(get('text'), 'touchmove', 100, [40])
            touch(get('text'), 'touchmove', 150, [60])
            touch(get('text'), 'touchend', 200)

            expect(onCancel).toHaveBeenCalledOnce()
          })

          it('should ask to close at a flick after a rest', () => {
            const { onCancel } = show()

            touch(get('text'), 'touchstart', 0, [0])
            touch(get('text'), 'touchmove', 1000, [20])
            touch(get('text'), 'touchmove', 1050, [60])
            touch(get('text'), 'touchend', 1060)

            expect(onCancel).toHaveBeenCalledOnce()
          })

          it('should go back when it is let go of near, at rest', () => {
            const { onCancel } = show()

            pull(get('text'))
            touch(get('text'), 'touchend', 500)

            expect(onCancel).not.toHaveBeenCalled()
            expect(get('dialog').style.translate).toBe('')
          })

          it('should go back when the browser takes the finger, and at a second one', () => {
            const { onCancel } = show()

            pull(get('text'))
            touch(get('text'), 'touchcancel', 24)

            expect(get('dialog').style.translate).toBe('')

            pull(get('text'))
            touch(get('text'), 'touchstart', 24, [40], [80])

            expect(get('dialog').style.translate).toBe('')

            touch(get('text'), 'touchmove', 32, [140], [180])
            touch(get('text'), 'touchend', 40)

            expect(get('dialog').style.translate).toBe('')
            expect(onCancel).not.toHaveBeenCalled()
          })

          it('should leave alone a press, and a finger that goes aside', () => {
            show()
            touch(get('text'), 'touchstart', 0, [0])

            expect(touch(get('text'), 'touchmove', 16, [3]).defaultPrevented).toBe(false)
            expect(touch(get('text'), 'touchmove', 32, [30, 40]).defaultPrevented).toBe(false)
            expect(touch(get('text'), 'touchmove', 48, [90, 40]).defaultPrevented).toBe(false)
          })

          it('should leave the finger to a browser that scrolls already', () => {
            show()
            touch(get('text'), 'touchstart', 0, [0])
            get('text').dispatchEvent(new TouchEvent('touchmove', {
              bubbles: true,
              touches: [
                new Touch({
                  identifier: 0,
                  target: get('text'),
                  clientY: 40
                })
              ]
            }))

            expect(get('dialog').style.translate).toBe('')
          })

          it('should leave the finger to what scrolls up under it', () => {
            show(`
              <ul id="list" style="block-size: 100px; overflow: auto">
                <li id="item" style="block-size: 900px"></li>
              </ul>
            `)
            get('list').scrollTop = 50

            expect(pull(get('item'))).toBeUndefined()

            get('list').scrollTop = 0

            expect(pull(get('item'))).toBe('0px 40px')
          })

          it('should leave the finger to a dialog that scrolls up itself, but for its handle', () => {
            show('<p style="block-size: 900px"></p>')
            get('dialog').scrollTop = 50

            expect(pull(get('text'))).toBeUndefined()
            expect(pull(get('handle'))).toBe('0px 40px')
          })

          it('should leave the finger to what takes a move down from the browser', () => {
            show('<div id="map"><p id="place"></p></div>')

            const isPulled = (touchAction: string) => {
              get('map').style.touchAction = touchAction

              return pull(get('place')) !== undefined
            }

            expect(['none', 'pan-x', 'pan-up', 'pinch-zoom'].filter(isPulled)).toEqual([])
            expect(['auto', 'manipulation', 'pan-y', 'pan-down pinch-zoom'].every(isPulled)).toBe(true)
          })

          it('should leave the finger to a script in the contents', () => {
            show('<canvas id="drawing"></canvas>')
            get('drawing').addEventListener('touchmove', event => event.preventDefault())
            pull(get('drawing'))

            expect(get('dialog').style.translate).toBe('')
          })

          it('should leave the finger to a selection, but for the handle', () => {
            show()
            getSelection()!.selectAllChildren(get('text'))

            expect(pull(get('text'))).toBeUndefined()
            expect(pull(get('handle'))).toBe('0px 40px')

            getSelection()!.collapseToStart()

            expect(pull(get('text'))).toBe('0px 40px')
          })

          it('should follow a finger while the selection is in the page under it', () => {
            append('<p id="page">Plants</p>')
            getSelection()!.selectAllChildren(get('page'))
            show()

            expect(getSelection()!.isCollapsed).toBe(false)
            expect(pull(get('text'))).toBe('0px 40px')
          })

          it('should leave the finger to a field while it has focus', () => {
            show('<input id="name">')
            get('name').focus()

            expect(pull(get('name'))).toBeUndefined()
            expect(pull(get('text'))).toBe('0px 40px')

            get('name').blur()

            expect(pull(get('name'))).toBe('0px 40px')
          })

          it('should leave the finger to a slider', () => {
            show('<input id="level" type="range">')

            expect(pull(get('level'))).toBeUndefined()
          })

          it('should leave the finger to a page that still goes up, zoomed in or moved by the keyboard', () => {
            show()

            const pulled = [120, 0].map((offsetTop) => {
              vi.stubGlobal('visualViewport', {
                scale: 1.5,
                offsetTop
              })

              return pull(get('text'))
            })

            vi.unstubAllGlobals()

            expect(pulled).toEqual([undefined, '0px 40px'])
          })

          it('should stay under a finger on a dialog or a popover over it', () => {
            show(`
              <dialog id="inner"><p id="question"></p></dialog>
              <div id="menu" popover><p id="action"></p></div>
            `)
            get('inner').showModal()
            get('menu').showPopover()

            expect(pull(get('question'))).toBeUndefined()
            expect(pull(get('action'))).toBeUndefined()
          })

          it('should stay while its handle is hidden', () => {
            show()
            get('handle').style.display = 'none'

            expect(pull(get('text'))).toBeUndefined()
          })

          it('should leave alone a dialog on its way out', () => {
            show()
            append('<style>#dialog { transition: opacity 100ms } #dialog[data-hiding] { opacity: 0 }</style>')
            hideDialog(get('dialog'))

            expect(pull(get('text'))).toBeUndefined()
          })

          it('should let go when what was under the finger has gone', () => {
            show()

            const text = get('text')

            pull(text)
            text.remove()
            touch(text, 'touchend', 500)

            expect(get('dialog').style.translate).toBe('')
          })

          it('should give back the inline styles of the application, stopped under the finger too', () => {
            const { stop } = show()

            get('dialog').style.transition = 'translate 1s'
            get('dialog').style.translate = '0px -8px'
            pull(get('text'))
            touch(get('text'), 'touchend', 500)

            expect(get('dialog').style.translate).toBe('0px -8px')

            pull(get('text'))
            stop()

            expect(get('dialog').style.translate).toBe('0px -8px')
            expect(get('dialog').style.transition).toBe('translate 1s')
            expect(pull(get('text'))).toBeUndefined()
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
