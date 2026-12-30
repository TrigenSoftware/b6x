import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  page,
  userEvent
} from 'vitest/browser'
import { COMPOSING } from '../../events.mock.ts'
import { stubFinger } from '../../focus.mock.ts'
import {
  append,
  get
} from '../../page.mock.ts'
import { touch } from '../../touch.mock.ts'
import {
  closeDialog,
  showDialog
} from '../Dialog/index.ts'
import {
  hidePopover,
  leavePopover,
  showPopover,
  watchPopover
} from './popover.ts'
import styles from './Popover.module.css'

const TRANSITION = `
  .fading {
    transition: opacity 100ms;
  }

  .fading[data-hiding] {
    opacity: 0;
  }
`

function isOpen(id: string) {
  return get(id).matches(':popover-open')
}

const POINTERS: [name: string, stub: () => void][] = [
  ['a mouse', () => {}],
  ['a finger', stubFinger]
]

function press(from: Element, to = from, pointerType = 'mouse') {
  const options = {
    bubbles: true,
    pointerType
  }

  from.dispatchEvent(new PointerEvent('pointerdown', options))
  to.dispatchEvent(new PointerEvent('pointerup', options))
}

function pressEscape(target: Element, options?: KeyboardEventInit) {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
    ...options
  })

  target.dispatchEvent(event)

  return event
}

describe('common', () => {
  describe('components', () => {
    describe('Popover', () => {
      describe('popover', () => {
        afterEach(() => {
          document.body.replaceChildren()
          vi.unstubAllGlobals()
        })

        describe('showPopover', () => {
          it('should show it under its anchor', () => {
            append(`
              <button id="anchor" style="position: fixed; top: 100px; left: 200px"></button>
              <div id="popover" class="${styles.root}" popover="manual"></div>
            `)

            showPopover(get('popover'), get('anchor'))

            const {
              left,
              bottom
            } = get('anchor').getBoundingClientRect()
            const box = get('popover').getBoundingClientRect()

            expect(isOpen('popover')).toBe(true)
            expect(box.left).toBe(left)
            expect(box.top).toBeCloseTo(bottom)
          })

          it('should turn over where there is no room under the anchor', () => {
            append(`
              <button id="anchor" style="position: fixed; bottom: 0; right: 0"></button>
              <div id="popover" class="${styles.root}" popover="manual">Popover</div>
            `)

            showPopover(get('popover'), get('anchor'))

            const {
              top,
              right
            } = get('anchor').getBoundingClientRect()
            const box = get('popover').getBoundingClientRect()

            expect(box.right).toBe(right)
            expect(box.bottom).toBeCloseTo(top)
          })

          it('should move an open one to another anchor and keep it when the anchor goes', () => {
            append(`
              <button id="first" style="position: fixed; top: 100px; left: 100px"></button>
              <button id="second" style="position: fixed; top: 100px; left: 300px"></button>
              <div id="popover" class="${styles.root}" popover="manual"></div>
            `)
            showPopover(get('popover'), get('first'))

            showPopover(get('popover'), get('second'))

            expect(get('popover').getBoundingClientRect().left).toBe(300)

            showPopover(get('popover'), null)

            expect(get('popover').getBoundingClientRect().left).toBe(300)
          })

          it('should leave an open one at its anchor alone', () => {
            append('<button id="anchor"></button><div id="popover" popover="manual"></div>')
            showPopover(get('popover'), get('anchor'))

            const onBeforeToggle = vi.fn()

            get('popover').addEventListener('beforetoggle', onBeforeToggle)
            showPopover(get('popover'), get('anchor'))

            expect(onBeforeToggle).not.toHaveBeenCalled()
          })

          it('should keep focus in it as it moves and give it back to what had it first', () => {
            append('<button id="first"></button><button id="second"></button><div id="popover" popover="manual"><input id="field"></div>')
            get('first').focus()
            showPopover(get('popover'), get('first'))
            get('field').focus()

            showPopover(get('popover'), get('second'))

            expect(get('field')).toHaveFocus()

            leavePopover(get('popover'))

            expect(get('first')).toHaveFocus()
          })

          it('should turn back one on its way out', async () => {
            append(`
              <style>${TRANSITION}</style>
              <div id="popover" class="fading" popover="manual"></div>
            `)

            const popover = get('popover')
            const onHidden = vi.fn()

            showPopover(popover, null)
            hidePopover(popover, onHidden)

            expect(popover.inert).toBe(true)

            const left = Promise.allSettled(popover.getAnimations().map(({ finished }) => finished))

            showPopover(popover, null)
            await left

            expect(popover.inert).toBe(false)
            expect(popover).not.toHaveAttribute('data-hiding')
            expect(isOpen('popover')).toBe(true)
            expect(onHidden).not.toHaveBeenCalled()
          })
        })

        describe('leavePopover', () => {
          it('should give focus back to what had it', () => {
            append('<button id="opener"></button><button id="anchor"></button><div id="popover" popover="manual"><input id="field"></div>')
            get('opener').focus()
            showPopover(get('popover'), get('anchor'))
            get('field').focus()

            leavePopover(get('popover'))

            expect(get('opener')).toHaveFocus()
          })

          it('should give it back to a field', () => {
            append('<input id="opener"><button id="anchor"></button><div id="popover" popover="manual"><button id="item"></button></div>')
            get('opener').focus()
            showPopover(get('popover'), get('anchor'))
            get('item').focus()

            leavePopover(get('popover'))

            expect(get('opener')).toHaveFocus()
          })

          it.each(POINTERS)('should give it to the anchor when nothing had it, under %s', (_pointer, stub) => {
            append('<button id="anchor"></button><div id="popover" popover="manual"><input id="field"></div>')
            stub()
            showPopover(get('popover'), get('anchor'))
            get('field').focus()

            leavePopover(get('popover'))

            expect(get('anchor')).toHaveFocus()
          })

          it('should give it to the anchor when what had it has gone from the page', () => {
            append('<button id="opener"></button><div id="popover" popover="manual"><button id="item"></button></div>')
            get('opener').focus()
            showPopover(get('popover'), get('opener'))
            get('item').focus()
            get('opener').remove()
            append('<button id="anchor"></button>')
            showPopover(get('popover'), get('anchor'))

            leavePopover(get('popover'))

            expect(get('anchor')).toHaveFocus()
          })

          it('should give it back when what had it in the popover has gone from the page', () => {
            append('<button id="opener"></button><div id="popover" popover="manual"><button id="item"></button></div>')
            get('opener').focus()
            showPopover(get('popover'), get('opener'))

            const unwatch = watchPopover(get('popover'), () => get('opener'), () => {})

            get('item').focus()
            get('item').remove()
            unwatch()
            leavePopover(get('popover'))

            expect(get('opener')).toHaveFocus()
          })

          it('should leave it to nobody when a press has taken it off the popover', () => {
            append('<button id="opener"></button><div id="popover" popover="manual"><button id="item"></button></div>')
            get('opener').focus()
            showPopover(get('popover'), get('opener'))

            const unwatch = watchPopover(get('popover'), () => get('opener'), () => {})

            get('item').focus()
            // As the browser does with one on the page itself
            get('item').blur()
            unwatch()
            leavePopover(get('popover'))

            expect(document.body).toHaveFocus()
          })

          it('should not give it back from a closed popover when another one has lost it', () => {
            append(`
              <button id="former"></button><div id="closed" popover="manual"><button id="choice"></button></div>
              <button id="opener"></button><div id="popover" popover="manual"><button id="item"></button></div>
            `)
            get('former').focus()
            showPopover(get('closed'), get('former'))
            get('closed').hidePopover()
            get('opener').focus()
            showPopover(get('popover'), get('opener'))

            const unwatch = watchPopover(get('popover'), () => get('opener'), () => {})

            get('item').focus()
            get('item').remove()
            unwatch()
            leavePopover(get('closed'))

            expect(document.body).toHaveFocus()

            leavePopover(get('popover'))

            expect(get('opener')).toHaveFocus()
          })

          // In Safari a press on a button in a dialog gives focus to the dialog
          it.each(POINTERS)('should give it to the anchor when a dialog around had it, under %s', (_pointer, stub) => {
            append(`
              <dialog id="dialog">
                <button id="anchor"></button>
                <div id="popover" popover="manual"><button id="item"></button></div>
              </dialog>
            `)
            stub()
            showDialog(get('dialog'))
            get('dialog').focus()
            showPopover(get('popover'), get('anchor'))
            get('item').focus()

            leavePopover(get('popover'))

            expect(get('anchor')).toHaveFocus()

            closeDialog(get('dialog'))
          })

          // As it does in a popover, which takes focus itself
          it.each(POINTERS)('should give it to the anchor when a popover around had it, under %s', (_pointer, stub) => {
            append(`
              <button id="opener"></button>
              <div id="outer" popover="manual" tabindex="-1">
                <button id="anchor"></button>
                <div id="popover" popover="manual"><button id="item"></button></div>
              </div>
            `)
            stub()
            showPopover(get('outer'), get('opener'))
            get('outer').focus()
            showPopover(get('popover'), get('anchor'))
            get('item').focus()

            leavePopover(get('popover'))

            expect(get('anchor')).toHaveFocus()

            leavePopover(get('outer'))

            expect(get('opener')).toHaveFocus()
          })

          describe('under a finger', () => {
            beforeEach(stubFinger)

            it('should give it back to a button', () => {
              append('<button id="opener"></button><button id="anchor"></button><div id="popover" popover="manual"><button id="item"></button></div>')
              get('opener').focus()
              showPopover(get('popover'), get('anchor'))
              get('item').focus()

              leavePopover(get('popover'))

              expect(get('opener')).toHaveFocus()
            })

            // It would raise the on-screen keyboard, or on an iPhone open a list or a picker
            it.each([
              '<input id="opener">',
              '<textarea id="opener"></textarea>',
              '<p id="opener" contenteditable></p>',
              '<select id="opener"></select>',
              '<input id="opener" type="date">',
              '<input id="opener" type="color">'
            ])('should give it to the anchor and not back to a field: %s', (field) => {
              const onFocus = vi.fn()

              append(`${field}<button id="anchor"></button><div id="popover" popover="manual"><button id="item"></button></div>`)
              get('opener').focus()
              get('opener').addEventListener('focus', onFocus)
              showPopover(get('popover'), get('anchor'))
              get('item').focus()

              leavePopover(get('popover'))

              expect(onFocus).not.toHaveBeenCalled()
              expect(get('anchor')).toHaveFocus()
            })

            it('should not give it back to a field that is the anchor', () => {
              const onFocus = vi.fn()

              append('<input id="anchor"><div id="popover" popover="manual"><button id="item"></button></div>')
              get('anchor').focus()
              get('anchor').addEventListener('focus', onFocus)
              showPopover(get('popover'), get('anchor'))
              get('item').focus()

              leavePopover(get('popover'))

              expect(onFocus).not.toHaveBeenCalled()
            })

            it('should not give it to a field that is the anchor when what had it has gone from the page', () => {
              const onFocus = vi.fn()

              append('<button id="opener"></button><input id="anchor"><div id="popover" popover="manual"><button id="item"></button></div>')
              get('anchor').addEventListener('focus', onFocus)
              get('opener').focus()
              showPopover(get('popover'), get('anchor'))
              get('item').focus()
              get('opener').remove()

              leavePopover(get('popover'))

              expect(onFocus).not.toHaveBeenCalled()
            })

            it('should not give it to a field that is the anchor when nothing had it', () => {
              const onFocus = vi.fn()

              append('<input id="anchor"><div id="popover" popover="manual"><button id="item"></button></div>')
              get('anchor').addEventListener('focus', onFocus)
              showPopover(get('popover'), get('anchor'))
              get('item').focus()

              leavePopover(get('popover'))

              expect(onFocus).not.toHaveBeenCalled()
            })
          })

          it('should leave focus that has gone elsewhere', () => {
            append('<button id="anchor"></button><button id="other"></button><div id="popover" popover="manual"></div>')
            showPopover(get('popover'), get('anchor'))
            get('other').focus()

            leavePopover(get('popover'))

            expect(get('other')).toHaveFocus()
          })
        })

        describe('closeDialog', () => {
          it('should give focus to the opener of a popover that has gone since it opened the dialog', () => {
            append(`
              <button id="opener"></button>
              <div id="popover" popover="manual"><button id="item"></button></div>
              <dialog id="dialog"><button></button></dialog>
            `)
            get('opener').focus()
            showPopover(get('popover'), get('opener'))
            get('item').focus()
            showDialog(get('dialog'))
            hidePopover(get('popover'), () => {})

            expect(get('dialog')).toContainElement(document.activeElement as HTMLElement)

            closeDialog(get('dialog'))

            expect(get('opener')).toHaveFocus()
          })
        })

        describe('hidePopover', () => {
          it('should close at once with no motion', () => {
            append('<div id="popover" popover="manual"></div>')

            const onHidden = vi.fn()

            showPopover(get('popover'), null)
            hidePopover(get('popover'), onHidden)

            expect(isOpen('popover')).toBe(false)
            expect(get('popover')).not.toHaveAttribute('data-hiding')
            expect(onHidden).toHaveBeenCalledOnce()
          })

          it('should stay over the page until it has left, out of reach', async () => {
            append(`
              <style>${TRANSITION}</style>
              <div id="popover" class="fading" popover="manual"></div>
            `)

            const popover = get('popover')
            const onHidden = vi.fn()

            showPopover(popover, null)
            hidePopover(popover, onHidden)
            hidePopover(popover, onHidden)

            expect(isOpen('popover')).toBe(true)
            expect(popover).toHaveAttribute('data-hiding')
            expect(popover.inert).toBe(true)

            await vi.waitFor(() => expect(isOpen('popover')).toBe(false))

            expect(popover).not.toHaveAttribute('data-hiding')
            expect(onHidden).toHaveBeenCalledOnce()
          })

          it('should not come back once it has left, whatever the transitions of the application', async () => {
            append(`
              <style>.all { transition: all 100ms allow-discrete } .all[data-hiding] { opacity: 0 }</style>
              <div id="popover" class="${styles.root} all" popover="manual"></div>
            `)
            showPopover(get('popover'), null)

            await new Promise<void>(resolve => hidePopover(get('popover'), resolve))

            expect(getComputedStyle(get('popover')).display).toBe('none')
          })
        })

        describe('watchPopover', () => {
          function watch(id = 'popover') {
            const onCancel = vi.fn()

            showPopover(get(id), get('anchor'))

            return {
              onCancel,
              stop: watchPopover(get(id), () => get('anchor'), onCancel)
            }
          }

          it('should hear a press outside, and not one on the popover or its anchor', () => {
            append('<button id="anchor"></button><p id="text"></p><div id="popover" popover="manual"><p id="inside"></p></div>')

            const {
              onCancel,
              stop
            } = watch()

            press(get('anchor'))
            press(get('inside'))

            expect(onCancel).not.toHaveBeenCalled()

            press(get('text'))

            expect(onCancel).toHaveBeenCalledOnce()

            stop()
            press(get('text'))

            expect(onCancel).toHaveBeenCalledOnce()
          })

          it('should not hear a press with one end inside', () => {
            append('<button id="anchor"></button><p id="text"></p><div id="popover" popover="manual"><p id="inside"></p></div>')

            const {
              onCancel,
              stop
            } = watch()

            press(get('inside'), get('text'))
            press(get('text'), get('inside'))

            expect(onCancel).not.toHaveBeenCalled()

            stop()
          })

          describe('under a finger', () => {
            beforeEach(() => append('<button id="anchor"></button><p id="text"></p><div id="popover" popover="manual"></div>'))

            it('should hear a press outside by the event that a click comes of', () => {
              const {
                onCancel,
                stop
              } = watch()

              press(get('text'), get('text'), 'touch')

              expect(onCancel).not.toHaveBeenCalled()

              const event = touch(get('text'), 'touchend', 0)

              expect(onCancel).toHaveBeenCalledExactlyOnceWith(event)

              stop()
            })

            it('should not hear one that has scrolled the page', () => {
              const {
                onCancel,
                stop
              } = watch()

              get('text').dispatchEvent(new PointerEvent('pointerdown', {
                bubbles: true,
                pointerType: 'touch'
              }))
              get('text').dispatchEvent(new TouchEvent('touchend', {
                bubbles: true
              }))

              expect(onCancel).not.toHaveBeenCalled()

              stop()
            })

            it('should not hear the one that has opened it, as by a long press', () => {
              const {
                onCancel,
                stop
              } = watch()

              get('text').dispatchEvent(new PointerEvent('pointerup', {
                bubbles: true,
                pointerType: 'touch'
              }))
              touch(get('text'), 'touchend', 0)

              expect(onCancel).not.toHaveBeenCalled()

              stop()
            })
          })

          it('should hear focus that goes outside, and not into the popover or its anchor', () => {
            append('<button id="anchor"></button><button id="other"></button><div id="popover" popover="manual"><input id="field"></div>')

            const {
              onCancel,
              stop
            } = watch()

            get('field').focus()
            get('anchor').focus()

            expect(onCancel).not.toHaveBeenCalled()

            get('other').focus()

            expect(onCancel).toHaveBeenCalledOnce()

            stop()
          })

          describe('in a dialog', () => {
            beforeEach(() => {
              append(`
                <dialog id="dialog">
                  <button id="anchor"></button>
                  <div id="popover" popover="manual"><input id="field"><p id="text">Text</p></div>
                </dialog>
              `)
              showDialog(get('dialog'))
            })

            afterEach(() => closeDialog(get('dialog')))

            // In Safari a press on a button there does the same
            it('should not hear a press on words in it, which gives focus to the dialog', async () => {
              const {
                onCancel,
                stop
              } = watch()

              get('field').focus()
              await userEvent.click(get('text'))

              expect(get('dialog')).toHaveFocus()
              expect(onCancel).not.toHaveBeenCalled()

              stop()
            })

            it('should hear a press on the dialog', () => {
              const {
                onCancel,
                stop
              } = watch()

              press(get('dialog'))

              expect(onCancel).toHaveBeenCalledOnce()

              stop()
            })
          })

          it('should hear Escape and keep it from a dialog around', () => {
            append('<button id="anchor"></button><div id="popover" popover="manual"></div>')

            const {
              onCancel,
              stop
            } = watch()

            expect(pressEscape(get('anchor')).defaultPrevented).toBe(true)
            expect(onCancel).toHaveBeenCalledOnce()

            stop()
          })

          it('should leave Escape to what has taken it', () => {
            append('<button id="anchor"></button><div id="popover" popover="manual"><input id="field"></div>')

            const {
              onCancel,
              stop
            } = watch()

            get('field').addEventListener('keydown', event => event.preventDefault(), {
              once: true
            })
            pressEscape(get('field'))

            expect(pressEscape(get('field'), COMPOSING).defaultPrevented).toBe(false)
            expect(onCancel).not.toHaveBeenCalled()

            stop()
          })

          it('should hear Escape in the dialog around it', () => {
            append('<dialog id="dialog"><button id="anchor"></button><div id="popover" popover="manual"></div></dialog>')
            showDialog(get('dialog'))

            const {
              onCancel,
              stop
            } = watch()

            pressEscape(get('anchor'))

            expect(onCancel).toHaveBeenCalledOnce()

            stop()
            closeDialog(get('dialog'))
          })

          it('should hear Escape once a popover inside is on its way out', () => {
            append(`
              <style>${TRANSITION}</style>
              <button id="anchor"></button>
              <div id="popover" popover="manual"><div id="inner" class="fading" popover="manual"></div></div>
            `)

            const {
              onCancel,
              stop
            } = watch()

            showPopover(get('inner'), null)
            hidePopover(get('inner'), () => {})

            expect(isOpen('inner')).toBe(true)

            pressEscape(document.body)

            expect(onCancel).toHaveBeenCalledOnce()

            stop()
          })

          it('should hear the back gesture every time', () => {
            append('<button id="anchor"></button><div id="popover" popover="manual"></div>')

            const watchers: CloseWatcher[] = []

            // The gesture itself is for a person to make
            vi.stubGlobal('CloseWatcher', class extends CloseWatcher {
              constructor(options?: CloseWatcherOptions) {
                super(options)
                watchers.push(this)
              }
            })

            const {
              onCancel,
              stop
            } = watch()

            watchers.at(-1)!.requestClose()
            watchers.at(-1)!.requestClose()

            expect(onCancel).toHaveBeenCalledTimes(2)

            stop()
            watchers.at(-1)!.requestClose()

            expect(onCancel).toHaveBeenCalledTimes(2)

            vi.unstubAllGlobals()
          })

          describe('as the window changes', () => {
            const resize = async (width: number) => {
              const resized = new Promise(resolve => addEventListener('resize', resolve, {
                once: true
              }))

              await page.viewport(width, 720)
              await resized
            }

            beforeEach(() => append(`
              <style>
                @media (width < 600px) {
                  #anchor {
                    display: none;
                  }
                }
              </style>
              <button id="anchor"></button>
              <div id="popover" popover="manual"></div>
            `))

            afterEach(() => page.viewport(1280, 720))

            it('should hear a breakpoint that hides its anchor', async () => {
              const {
                onCancel,
                stop
              } = watch()

              await resize(500)

              expect(onCancel).toHaveBeenCalledOnce()

              stop()
            })

            it('should not hear it while its anchor is there', async () => {
              const {
                onCancel,
                stop
              } = watch()

              await resize(700)

              expect(onCancel).not.toHaveBeenCalled()

              stop()
            })

            it('should not hear it with no anchor', async () => {
              const onCancel = vi.fn()

              showPopover(get('popover'), null)

              const stop = watchPopover(get('popover'), () => null, onCancel)

              await resize(500)

              expect(onCancel).not.toHaveBeenCalled()

              stop()
            })
          })

          it('should leave Escape to a popover inside and to a dialog over it', () => {
            append(`
              <button id="anchor"></button>
              <div id="popover" popover="manual">
                <div id="inner" popover="manual"></div>
                <dialog id="dialog"><button id="button"></button></dialog>
              </div>
            `)

            const outer = watch()
            const inner = watch('inner')

            pressEscape(document.body)

            expect(inner.onCancel).toHaveBeenCalledOnce()
            expect(outer.onCancel).not.toHaveBeenCalled()

            inner.stop()
            get('inner').hidePopover()
            pressEscape(get('button'))

            expect(outer.onCancel).not.toHaveBeenCalled()

            pressEscape(document.body)

            expect(outer.onCancel).toHaveBeenCalledOnce()

            outer.stop()
          })
        })
      })
    })
  })
})
