import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  append,
  get
} from './page.mock.ts'
import { touch } from './touch.mock.ts'
import {
  type Pull,
  isTaken,
  watchPull
} from './touch.ts'

describe('common', () => {
  describe('touch', () => {
    afterEach(() => {
      document.body.replaceChildren()
      vi.unstubAllGlobals()
    })

    describe('isTaken', () => {
      const page = document.documentElement

      it('should leave the finger to what scrolls up under it', () => {
        append(`
          <ul id="list" style="block-size: 100px; overflow: auto">
            <li id="item" style="block-size: 900px"></li>
          </ul>
        `)
        get('list').scrollTop = 50

        expect(isTaken(page, get('item'))).toBe(true)

        get('list').scrollTop = 0

        expect(isTaken(page, get('item'))).toBe(false)
      })

      it('should leave it to an area that scrolls up itself', () => {
        append(`
          <dialog id="dialog" style="block-size: 100px">
            <p id="text" style="block-size: 900px"></p>
          </dialog>
        `)
        get<HTMLDialogElement>('dialog').showModal()
        get('dialog').scrollTop = 50

        expect(isTaken(get('dialog'), get('text'))).toBe(true)
      })

      it('should leave it to what takes a move down from the browser', () => {
        append('<div id="map"><p id="place"></p></div>')

        const isTakenWith = (touchAction: string) => {
          get('map').style.touchAction = touchAction

          return isTaken(page, get('place'))
        }

        expect(['none', 'pan-x', 'pan-up', 'pinch-zoom'].every(isTakenWith)).toBe(true)
        expect(['auto', 'manipulation', 'pan-y', 'pan-down pinch-zoom'].filter(isTakenWith)).toEqual([])
      })

      it('should leave it to a selection in the area, and not to one outside', () => {
        append('<p id="plants">Plants</p><dialog id="dialog"><p id="text">Basil</p></dialog>')
        getSelection()!.selectAllChildren(get('plants'))
        get<HTMLDialogElement>('dialog').showModal()

        expect(getSelection()!.isCollapsed).toBe(false)
        expect(isTaken(get('dialog'), get('text'))).toBe(false)

        getSelection()!.selectAllChildren(get('text'))

        expect(isTaken(get('dialog'), get('text'))).toBe(true)

        getSelection()!.collapseToStart()

        expect(isTaken(get('dialog'), get('text'))).toBe(false)
      })

      it('should leave it to a field while that has focus', () => {
        append('<input id="name"><p id="text">Basil</p>')
        get('name').focus()

        expect(isTaken(page, get('name'))).toBe(true)
        expect(isTaken(page, get('text'))).toBe(false)

        get('name').blur()

        expect(isTaken(page, get('name'))).toBe(false)
      })

      it('should leave it to a slider', () => {
        append('<input id="level" type="range">')

        expect(isTaken(page, get('level'))).toBe(true)
      })

      it('should leave it to a page that still goes up, zoomed in or moved by the keyboard', () => {
        append('<p id="text">Basil</p>')

        const isTakenAt = (offsetTop: number) => {
          vi.stubGlobal('visualViewport', {
            offsetTop
          })

          return isTaken(page, get('text'))
        }

        expect([120, 0].map(isTakenAt)).toEqual([true, false])
      })

      it('should leave it to a dialog or a popover over the area', () => {
        append(`
          <dialog id="dialog">
            <p id="text">Basil</p>
            <div id="menu" popover><p id="action"></p></div>
          </dialog>
        `)
        get<HTMLDialogElement>('dialog').showModal()
        get('menu').showPopover()

        expect(isTaken(page, get('text'))).toBe(true)
        expect(isTaken(get('dialog'), get('text'))).toBe(false)
        expect(isTaken(get('dialog'), get('action'))).toBe(true)
      })
    })

    describe('watchPull', () => {
      // Words in an area, and what hears of a pull by them
      function show() {
        const onMove = vi.fn<Pull['onMove']>()
        const onEnd = vi.fn<Pull['onEnd']>()
        const onStart = vi.fn((_target: Element): Pull | undefined => ({
          onMove,
          onEnd
        }))

        append('<div id="area"><p id="text">Basil</p></div>')

        return {
          text: get('text'),
          onStart,
          onMove,
          onEnd,
          stop: watchPull(get('area'), onStart)
        }
      }

      it('should tell how far down the finger is, and when', () => {
        const {
          text,
          onStart,
          onMove
        } = show()

        touch(text, 'touchstart', 0, [100])
        touch(text, 'touchmove', 16, [140])
        touch(text, 'touchmove', 32, [90])

        expect(onStart).toHaveBeenCalledExactlyOnceWith(text)
        expect(onMove.mock.calls).toEqual([[40, 1016], [0, 1032]])
      })

      it('should keep the finger from the browser, on its way back too', () => {
        const { text } = show()

        touch(text, 'touchstart', 0, [0])

        expect(touch(text, 'touchmove', 16, [40]).defaultPrevented).toBe(true)
        expect(touch(text, 'touchmove', 32, [-10]).defaultPrevented).toBe(true)
      })

      it('should hear a finger that comes down after it has gone up', () => {
        const {
          text,
          onMove
        } = show()

        touch(text, 'touchstart', 0, [0])

        expect(touch(text, 'touchmove', 16, [-30]).defaultPrevented).toBe(false)

        touch(text, 'touchmove', 32, [40])

        expect(onMove).toHaveBeenCalledExactlyOnceWith(40, 1032)
      })

      it('should leave alone a press, and a finger that goes aside', () => {
        const {
          text,
          onStart
        } = show()

        touch(text, 'touchstart', 0, [0])

        expect(touch(text, 'touchmove', 16, [3]).defaultPrevented).toBe(false)
        expect(touch(text, 'touchmove', 32, [30, 40]).defaultPrevented).toBe(false)
        expect(touch(text, 'touchmove', 48, [90, 40]).defaultPrevented).toBe(false)
        expect(onStart).not.toHaveBeenCalled()
      })

      it('should leave the finger to a browser that scrolls already', () => {
        const {
          text,
          onStart
        } = show()

        touch(text, 'touchstart', 0, [0])
        text.dispatchEvent(new TouchEvent('touchmove', {
          bubbles: true,
          touches: [
            new Touch({
              identifier: 0,
              target: text,
              clientY: 40
            })
          ]
        }))

        expect(onStart).not.toHaveBeenCalled()
      })

      it('should leave the finger to a script in the area', () => {
        const {
          text,
          onStart
        } = show()

        text.addEventListener('touchmove', event => event.preventDefault())
        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])

        expect(onStart).not.toHaveBeenCalled()
      })

      it('should leave a finger that is not to pull until it is put down again', () => {
        const {
          text,
          onStart
        } = show()

        onStart.mockReturnValueOnce(undefined)
        touch(text, 'touchstart', 0, [0])

        expect(touch(text, 'touchmove', 16, [40]).defaultPrevented).toBe(false)
        expect(touch(text, 'touchmove', 32, [90]).defaultPrevented).toBe(false)

        touch(text, 'touchend', 48)
        touch(text, 'touchstart', 500, [0])

        expect(touch(text, 'touchmove', 516, [40]).defaultPrevented).toBe(true)
      })

      it('should tell when the finger was let go of', () => {
        const {
          text,
          onEnd
        } = show()

        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])
        touch(text, 'touchend', 500)

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(1500)
      })

      it('should tell it when what was under the finger has gone too', () => {
        const {
          text,
          onEnd
        } = show()

        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])
        text.remove()
        touch(text, 'touchend', 500)

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(1500)
      })

      it('should end with no time when the browser takes the finger', () => {
        const {
          text,
          onEnd
        } = show()

        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])
        touch(text, 'touchcancel', 32)

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(undefined)
      })

      it('should end with no time at a second finger, and hear neither of them', () => {
        const {
          text,
          onStart,
          onEnd
        } = show()

        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])
        touch(text, 'touchstart', 32, [40], [80])

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(undefined)
        expect(touch(text, 'touchmove', 48, [140], [180]).defaultPrevented).toBe(false)

        touch(text, 'touchend', 64, [140])

        expect(touch(text, 'touchmove', 80, [240]).defaultPrevented).toBe(false)
        expect(onStart).toHaveBeenCalledOnce()
        expect(onEnd).toHaveBeenCalledOnce()
      })

      it('should end with no time once stopped, and hear no other finger', () => {
        const {
          text,
          onStart,
          onEnd,
          stop
        } = show()

        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])
        stop()

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(undefined)

        touch(text, 'touchend', 32)
        touch(text, 'touchstart', 500, [0])
        touch(text, 'touchmove', 516, [40])

        expect(onStart).toHaveBeenCalledOnce()
        expect(onEnd).toHaveBeenCalledOnce()
      })
    })
  })
})
