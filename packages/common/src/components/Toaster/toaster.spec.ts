import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import { stubFinger } from '../../focus.mock.ts'
import {
  append,
  get
} from '../../page.mock.ts'
import { touch } from '../../touch.mock.ts'
import {
  hideToast,
  leaveToast,
  showToaster,
  watchToast
} from './toaster.ts'
import styles from './Toaster.module.css'

const DURATION = 300

function wait(time: number) {
  return new Promise(resolve => setTimeout(resolve, time))
}

describe('common', () => {
  describe('components', () => {
    describe('Toaster', () => {
      describe('toaster', () => {
        beforeEach(async () => {
          append(`
            <style>
              .fading { transition: opacity 200ms }
              .fading[data-hiding] { opacity: 0 }
              #toaster > div { inline-size: 200px }
            </style>
            <button id="outside">Outside</button>
            <input id="field">
            <section id="toaster" class="${styles.root}" popover="manual">
              <div id="saved" class="${styles.toast}" tabindex="-1">Saved<button id="saved-close">Close</button></div>
              <div id="sent" class="${styles.toast}" tabindex="-1">Sent<button id="sent-close">Close</button></div>
              <div id="gone" class="${styles.toast}" tabindex="-1">Gone<button id="gone-close">Close</button></div>
            </section>
          `)
          showToaster(get('toaster'))
          // The mouse stays where the spec before it has left it
          await userEvent.hover(get('outside'))
        })

        afterEach(() => {
          document.body.replaceChildren()
          vi.unstubAllGlobals()
          vi.restoreAllMocks()
        })

        describe('showToaster', () => {
          it('should show the place over the page, with no box of its own', () => {
            expect(get('toaster')).toBeVisible()
            expect(get('toaster')).toHaveStyle({
              padding: '0px',
              borderWidth: '0px',
              backgroundColor: 'rgba(0, 0, 0, 0)'
            })
          })

          it('should lay nothing between the place and the page', () => {
            expect(getComputedStyle(get('toaster'), '::backdrop').display).toBe('none')
          })

          it('should let a press between the toasts through', () => {
            get('gone').style.marginBlockStart = '20px'

            const { bottom, left } = get('sent').getBoundingClientRect()
            const isInToaster = (y: number) => get('toaster').contains(document.elementFromPoint(left + 5, y))

            expect(isInToaster(bottom - 5)).toBe(true)
            expect(isInToaster(bottom + 5)).toBe(false)
          })

          it('should leave focus where it was as a button in it is pressed', async () => {
            get('field').focus()
            await userEvent.click(get('saved-close'))

            expect(get('field')).toHaveFocus()
          })
        })

        describe('leaveToast', () => {
          it('should move focus on to the next toast', () => {
            get('sent-close').focus()
            leaveToast(get('sent'))

            expect(get('gone')).toHaveFocus()
          })

          it('should leave it where it is outside the toast', () => {
            get('saved-close').focus()
            leaveToast(get('sent'))

            expect(get('saved-close')).toHaveFocus()
          })
        })

        describe('hideToast', () => {
          it('should keep the toast until its motion is over', async () => {
            const onHidden = vi.fn()

            get('sent').className += ' fading'
            hideToast(get('sent'), '', onHidden)

            expect(get('sent')).toHaveAttribute('data-hiding', '')
            expect(onHidden).not.toHaveBeenCalled()

            await vi.waitFor(() => expect(onHidden).toHaveBeenCalledOnce())
          })

          it('should be done at once with no motion', () => {
            const onHidden = vi.fn()

            hideToast(get('sent'), '', onHidden)

            expect(onHidden).toHaveBeenCalledOnce()
          })

          it('should send it out of the window the way it is told', () => {
            hideToast(get('sent'), 'left', vi.fn())
            hideToast(get('gone'), 'right', vi.fn())

            expect(get('sent').getBoundingClientRect().right).toBeLessThan(0)
            expect(get('gone').getBoundingClientRect().left).toBeGreaterThan(innerWidth)
          })

          it('should tell of it once', () => {
            const onHidden = vi.fn()

            hideToast(get('sent'), '', onHidden)
            hideToast(get('sent'), '', onHidden)

            expect(onHidden).toHaveBeenCalledOnce()
          })

          it('should tell of none that has been taken out of the page before that', async () => {
            const onHidden = vi.fn()

            get('sent').className += ' fading'
            hideToast(get('sent'), '', onHidden)
            await wait(50)
            get('sent').remove()
            await wait(50)

            expect(onHidden).not.toHaveBeenCalled()
          })

          it('should let nobody hear the second press of a double one', () => {
            const onClick = vi.fn()

            get('sent-close').addEventListener('click', onClick)
            get('sent').className += ' fading'
            hideToast(get('sent'), '', vi.fn())
            get('sent-close').click()

            expect(onClick).not.toHaveBeenCalled()
          })

          it('should move focus on to the next toast that stays, or to the one before it', () => {
            for (const id of ['sent', 'saved', 'gone']) {
              get(id).className += ' fading'
            }

            get('saved-close').focus()
            hideToast(get('sent'), '', vi.fn())

            expect(get('saved-close')).toHaveFocus()

            hideToast(get('saved'), '', vi.fn())

            expect(get('gone')).toHaveFocus()
          })

          it('should move it to the one before when there is none after', () => {
            get('gone-close').focus()
            hideToast(get('gone'), '', vi.fn())

            expect(get('sent')).toHaveFocus()
          })

          it('should give it back to where it came from as the last one leaves', () => {
            get('saved').remove()
            get('gone').remove()
            get('outside').focus()
            get('sent-close').focus()
            get('sent').focus()
            hideToast(get('sent'), '', vi.fn())

            expect(get('outside')).toHaveFocus()
          })

          it('should give it back also once the window has been left and come back to', () => {
            get('saved').remove()
            get('gone').remove()
            get('outside').focus()
            get('sent-close').focus()
            // As the browser tells of it then: from nowhere
            get('sent-close').dispatchEvent(new FocusEvent('focusin', {
              bubbles: true
            }))
            hideToast(get('sent'), '', vi.fn())

            expect(get('outside')).toHaveFocus()
          })

          it('should not give it back to a field under a finger', () => {
            stubFinger()
            get('saved').remove()
            get('gone').remove()
            get('field').focus()
            get('sent').focus()
            hideToast(get('sent'), '', vi.fn())

            expect(get('field')).not.toHaveFocus()
          })

          it('should leave it where it is outside the toast', () => {
            get('outside').focus()
            hideToast(get('sent'), '', vi.fn())

            expect(get('outside')).toHaveFocus()
          })
        })

        describe('watchToast', () => {
          let stop = () => { /* None yet */ }

          beforeEach(() => {
            vi.useFakeTimers({
              toFake: ['setInterval', 'clearInterval']
            })
          })

          afterEach(() => {
            stop()
            vi.useRealTimers()
          })

          function watch(duration?: number) {
            const onHide = vi.fn(() => stop())

            stop = watchToast(get('sent'), onHide, duration)

            return onHide
          }

          // How far a finger goes, in the time that it takes, in milliseconds
          function pull(right: number, time: number, down = 0) {
            touch(get('sent'), 'touchstart', 0, [0, 0])
            touch(get('sent'), 'touchmove', time / 2, [down / 2, right / 2])
            touch(get('sent'), 'touchmove', time, [down, right])
          }

          it('should tell when its time is out', () => {
            const onHide = watch(DURATION)

            vi.advanceTimersByTime(DURATION - 1)

            expect(onHide).not.toHaveBeenCalled()

            vi.advanceTimersByTime(1)

            expect(onHide).toHaveBeenCalledExactlyOnceWith('')
          })

          it('should leave it for good without one', () => {
            const onHide = watch()

            vi.advanceTimersByTime(DURATION * 2)

            expect(onHide).not.toHaveBeenCalled()
          })

          it('should run no timer when it has no end', () => {
            watch(Infinity)

            expect(vi.getTimerCount()).toBe(0)
          })

          it('should wait while a mouse is in any of the toasts', async () => {
            // The time goes on while the mouse is on its way
            await userEvent.hover(get('gone'))

            const onHide = watch(DURATION)

            vi.advanceTimersByTime(DURATION * 2)

            expect(onHide).not.toHaveBeenCalled()
          })

          it('should not wait for a finger, which leaves a hover where it has pressed', async () => {
            stubFinger()
            await userEvent.hover(get('gone'))

            const onHide = watch(DURATION)

            vi.advanceTimersByTime(DURATION)

            expect(onHide).toHaveBeenCalledOnce()
          })

          it('should wait while focus is in any of them, and then for as long again', () => {
            const onHide = watch(DURATION)

            get('saved-close').focus()
            vi.advanceTimersByTime(DURATION * 2)

            expect(onHide).not.toHaveBeenCalled()

            get('saved-close').blur()
            vi.advanceTimersByTime(DURATION - 1)

            expect(onHide).not.toHaveBeenCalled()

            vi.advanceTimersByTime(1)

            expect(onHide).toHaveBeenCalledOnce()
          })

          it('should wait while the page is out of sight', () => {
            const onHide = watch(DURATION)

            vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
            vi.advanceTimersByTime(DURATION * 2)

            expect(onHide).not.toHaveBeenCalled()
          })

          it('should start its time anew as its words change', () => {
            const onHide = watch(DURATION)

            vi.advanceTimersByTime(200)
            get('sent').firstChild!.nodeValue = 'Sent twice'
            vi.advanceTimersByTime(DURATION)

            expect(onHide).not.toHaveBeenCalled()

            vi.advanceTimersByTime(100)

            expect(onHide).toHaveBeenCalledOnce()
          })

          it('should not start it anew as the words of another change', () => {
            const onHide = watch(DURATION)

            vi.advanceTimersByTime(200)
            get('saved').firstChild!.nodeValue = 'Saved twice'
            vi.advanceTimersByTime(100)

            expect(onHide).toHaveBeenCalledOnce()
          })

          it('should start its time anew as a finger begins to pull it', () => {
            const onHide = watch(DURATION)

            vi.advanceTimersByTime(200)
            pull(20, 60)
            vi.advanceTimersByTime(DURATION - 1)

            expect(onHide).not.toHaveBeenCalled()

            vi.advanceTimersByTime(1)

            expect(onHide).toHaveBeenCalledOnce()
          })

          it('should tell which way a finger has pulled it', () => {
            const onHide = watch()

            pull(100, 400)
            touch(get('sent'), 'touchend', 1000)

            expect(onHide).toHaveBeenCalledExactlyOnceWith('right')
          })

          it('should tell of a flick, however short', () => {
            const onHide = watch()

            pull(-30, 60)
            touch(get('sent'), 'touchend', 60)

            expect(onHide).toHaveBeenCalledExactlyOnceWith('left')
          })

          it('should follow the finger, and stay when let go of near', () => {
            const onHide = watch()

            pull(-40, 400)

            expect(get('sent')).toHaveStyle({
              translate: '-40px'
            })

            touch(get('sent'), 'touchend', 1000)

            expect(get('sent').style.translate).toBe('')
            expect(onHide).not.toHaveBeenCalled()
          })

          it('should not take a flick back for one that goes on', () => {
            const onHide = watch()

            pull(120, 400)
            touch(get('sent'), 'touchmove', 440, [0, 50])
            touch(get('sent'), 'touchend', 450)

            expect(onHide).not.toHaveBeenCalled()
          })

          it('should leave a finger that goes down to the page', () => {
            const onHide = watch()

            pull(10, 60, 100)
            touch(get('sent'), 'touchend', 60)

            expect(get('sent').style.translate).toBe('')
            expect(onHide).not.toHaveBeenCalled()
          })

          it('should leave it to a selection in the toast', () => {
            const onHide = watch()

            getSelection()!.selectAllChildren(get('sent'))
            pull(100, 60)
            touch(get('sent'), 'touchend', 60)
            getSelection()!.removeAllRanges()

            expect(onHide).not.toHaveBeenCalled()
          })

          it('should not hear a finger on one that leaves', () => {
            const onHide = watch()

            get('sent').className += ' fading'
            hideToast(get('sent'), '', vi.fn())
            pull(100, 60)
            touch(get('sent'), 'touchend', 60)

            expect(onHide).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
