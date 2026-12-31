import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { stubFinger } from '@b6x/test/focus'
import {
  append,
  get
} from '@b6x/test/page'
import { touch } from '@b6x/test/touch'
import {
  type Pinch,
  type Pull,
  isTaken,
  watchDoublePress,
  watchLongPress,
  watchPinch,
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

      it('should leave it to a picture zoomed in, wherever that is scrolled', () => {
        append('<div id="area"><p id="picture"></p></div>')

        expect(isTaken(page, get('picture'))).toBe(false)

        get('area').dataset.zoomed = ''

        expect(isTaken(page, get('picture'))).toBe(true)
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
      function show(aside?: boolean) {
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
          stop: watchPull(get('area'), onStart, aside)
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

      it('should tell how far aside it is, either way, and leave alone one that goes down', () => {
        const {
          text,
          onStart,
          onMove
        } = show(true)

        touch(text, 'touchstart', 0, [0, 100])

        expect(touch(text, 'touchmove', 16, [40, 90]).defaultPrevented).toBe(false)

        touch(text, 'touchend', 32)

        expect(onStart).not.toHaveBeenCalled()

        touch(text, 'touchstart', 500, [0, 100])

        expect(touch(text, 'touchmove', 516, [10, 60]).defaultPrevented).toBe(true)

        touch(text, 'touchmove', 532, [90, 130])

        expect(onMove.mock.calls).toEqual([[-40, 1516], [30, 1532]])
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

      it('should go on when what was under the finger has gone', () => {
        const {
          text,
          onMove
        } = show()

        touch(text, 'touchstart', 0, [0])
        touch(text, 'touchmove', 16, [40])
        text.remove()

        expect(touch(text, 'touchmove', 32, [90]).defaultPrevented).toBe(true)
        expect(onMove.mock.calls).toEqual([[40, 1016], [90, 1032]])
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

    describe('watchPinch', () => {
      // A picture in an area, and what hears of a pinch on it
      function show() {
        const onMove = vi.fn<Pinch['onMove']>()
        const onEnd = vi.fn<Pinch['onEnd']>()
        const onStart = vi.fn((_x: number, _y: number): Pinch | undefined => ({
          onMove,
          onEnd
        }))

        append('<div id="area"><p id="picture">Basil</p></div>')

        const controller = new AbortController()

        watchPinch(get('area'), onStart, controller.signal)

        return {
          picture: get('picture'),
          onStart,
          onMove,
          onEnd,
          stop: () => controller.abort()
        }
      }

      it('should tell how many times further apart two fingers go, and what is between them', () => {
        const {
          picture,
          onStart,
          onMove,
          onEnd
        } = show()

        touch(picture, 'touchstart', 0, [100, 100])
        touch(picture, 'touchstart', 16, [100, 100], [100, 200])

        expect(onStart).toHaveBeenCalledExactlyOnceWith(150, 100)

        touch(picture, 'touchmove', 32, [100, 100], [100, 300])
        touch(picture, 'touchmove', 48, [120, 200], [120, 250])

        expect(onMove.mock.calls).toEqual([[2, 200, 100], [0.5, 225, 120]])
        expect(onEnd).not.toHaveBeenCalled()

        touch(picture, 'touchend', 64, [120, 200])

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(0.5, 225, 120)
      })

      it('should keep two fingers from the browser, and leave it one', () => {
        const { picture } = show()

        touch(picture, 'touchstart', 0, [100, 100])

        expect(touch(picture, 'touchmove', 16, [140, 100]).defaultPrevented).toBe(false)

        touch(picture, 'touchstart', 32, [140, 100], [100, 200])

        expect(touch(picture, 'touchmove', 48, [140, 100], [100, 300]).defaultPrevented).toBe(true)

        touch(picture, 'touchend', 64, [140, 100])

        expect(touch(picture, 'touchmove', 80, [200, 100]).defaultPrevented).toBe(false)
      })

      it('should end when a third finger comes, and when the browser takes them', () => {
        const {
          picture,
          onStart,
          onEnd
        } = show()

        touch(picture, 'touchstart', 0, [100, 100], [100, 200])
        touch(picture, 'touchstart', 16, [100, 100], [100, 200], [100, 300])

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(1, 150, 100)

        touch(picture, 'touchstart', 32, [100, 100], [100, 200])
        touch(picture, 'touchcancel', 48)

        expect(onStart).toHaveBeenCalledTimes(2)
        expect(onEnd).toHaveBeenCalledTimes(2)
      })

      it('should go on, and end, when what was under the fingers has gone', () => {
        const {
          picture,
          onMove,
          onEnd
        } = show()

        touch(picture, 'touchstart', 0, [100, 100], [100, 200])
        picture.remove()

        expect(touch(picture, 'touchmove', 16, [100, 100], [100, 300]).defaultPrevented).toBe(true)
        expect(onMove).toHaveBeenCalledExactlyOnceWith(2, 200, 100)

        touch(picture, 'touchend', 32, [100, 100])

        expect(onEnd).toHaveBeenCalledExactlyOnceWith(2, 200, 100)
      })

      it('should wait for the last finger when the other one was put beside the area', () => {
        const {
          picture,
          onMove,
          onEnd
        } = show()

        touch(document.body, 'touchstart', 0, [100, 100])
        touch(picture, 'touchstart', 16, [100, 100], [100, 200])
        touch(document.body, 'touchend', 32, [100, 200])

        expect(touch(picture, 'touchmove', 48, [100, 250]).defaultPrevented).toBe(false)
        expect(onMove).not.toHaveBeenCalled()
        expect(onEnd).not.toHaveBeenCalled()

        touch(picture, 'touchend', 64)

        expect(onEnd).toHaveBeenCalledOnce()
      })

      it('should leave the fingers to a page zoomed in already', () => {
        const viewport = Object.assign(new EventTarget(), {
          scale: 1
        })

        vi.stubGlobal('visualViewport', viewport)

        const {
          picture,
          onStart
        } = show()

        expect(get('area').style.touchAction).toBe('pan-x pan-y')

        viewport.scale = 2
        viewport.dispatchEvent(new Event('resize'))
        touch(picture, 'touchstart', 0, [100, 100], [100, 200])

        expect(get('area').style.touchAction).toBe('manipulation')
        expect(touch(picture, 'touchmove', 16, [100, 100], [100, 300]).defaultPrevented).toBe(false)
        expect(onStart).not.toHaveBeenCalled()

        viewport.scale = 1
        viewport.dispatchEvent(new Event('resize'))

        expect(get('area').style.touchAction).toBe('pan-x pan-y')
      })

      it('should leave them to a scroll of the browser under way', () => {
        const {
          picture,
          onMove
        } = show()

        touch(picture, 'touchstart', 0, [100, 100], [100, 200])
        // It does not ask any more: the event cannot be cancelled
        picture.dispatchEvent(new TouchEvent('touchmove', {
          bubbles: true,
          touches: [100, 300].map((clientX, identifier) => new Touch({
            identifier,
            target: picture,
            clientX
          }))
        }))

        expect(onMove).not.toHaveBeenCalled()
      })

      it('should leave them to the browser with nothing to pinch', () => {
        const {
          picture,
          onStart
        } = show()

        onStart.mockReturnValueOnce(undefined)
        touch(picture, 'touchstart', 0, [100, 100], [100, 200])

        expect(touch(picture, 'touchmove', 16, [100, 100], [100, 300]).defaultPrevented).toBe(false)
      })

      it('should end once stopped, and hear no other fingers', () => {
        const {
          picture,
          onStart,
          onEnd,
          stop
        } = show()

        touch(picture, 'touchstart', 0, [100, 100], [100, 200])
        stop()

        expect(onEnd).toHaveBeenCalledOnce()

        touch(picture, 'touchend', 16)
        touch(picture, 'touchstart', 32, [100, 100], [100, 200])

        expect(onStart).toHaveBeenCalledOnce()
      })
    })

    describe('watchDoublePress', () => {
      function show() {
        const onPress = vi.fn((_event: MouseEvent) => {})
        const controller = new AbortController()

        append('<div id="area"><p id="picture">Basil</p></div>')
        watchDoublePress(get('area'), onPress, controller.signal)

        return {
          onPress,
          stop: () => controller.abort()
        }
      }

      function press(time: number, clientX = 100, pointerType = 'touch', isPrimary = true) {
        const event = new PointerEvent('pointerup', {
          bubbles: true,
          clientX,
          pointerType,
          isPrimary
        })

        Object.defineProperty(event, 'timeStamp', {
          value: 1000 + time
        })
        get('picture').dispatchEvent(event)
      }

      function pressTwice() {
        get('picture').dispatchEvent(new MouseEvent('dblclick', {
          bubbles: true
        }))
      }

      it('should hear two presses of a finger one after another, and a third one for the first of the next', () => {
        const { onPress } = show()

        press(0)

        expect(onPress).not.toHaveBeenCalled()

        press(100, 110)

        expect(onPress).toHaveBeenCalledOnce()
        expect(onPress.mock.lastCall![0].clientX).toBe(110)

        press(200)

        expect(onPress).toHaveBeenCalledOnce()

        press(300)

        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should not take for it two fingers that go one after the other', () => {
        const { onPress } = show()

        press(0)
        press(50, 110, 'touch', false)

        expect(onPress).not.toHaveBeenCalled()

        press(400, 100, 'touch', false)
        press(450)

        expect(onPress).not.toHaveBeenCalled()
      })

      it('should not take for it two presses far from each other', () => {
        const { onPress } = show()

        press(0)
        press(400)
        press(500, 200)

        expect(onPress).not.toHaveBeenCalled()
      })

      it('should hear of a finger once where the browser says it too', () => {
        const { onPress } = show()

        press(0)
        press(200)
        pressTwice()

        expect(onPress).toHaveBeenCalledOnce()
      })

      it('should take the word of the browser for a finger that it has not heard twice', () => {
        const { onPress } = show()

        press(0)
        pressTwice()

        expect(onPress).toHaveBeenCalledOnce()

        // And the press is no first one of the next two
        press(200)

        expect(onPress).toHaveBeenCalledOnce()
      })

      it('should hear that of a mouse from the system', () => {
        const { onPress } = show()

        press(0, 100, 'mouse')
        press(200, 100, 'mouse')

        expect(onPress).not.toHaveBeenCalled()

        pressTwice()

        expect(onPress).toHaveBeenCalledOnce()
      })

      it('should hear none once stopped', () => {
        const {
          onPress,
          stop
        } = show()

        stop()
        press(0)
        press(200)

        expect(onPress).not.toHaveBeenCalled()
      })
    })

    describe('watchLongPress', () => {
      function show(html = '<div id="card"><a id="link" href="#basil">Basil</a></div>') {
        const onPress = vi.fn()

        append(html)

        return {
          card: get('card'),
          onPress,
          stop: watchLongPress(get('card'), onPress)
        }
      }

      // The browser is to open its menu
      function hold(id: string, pointerType = 'touch') {
        const event = new PointerEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          pointerType
        })

        get(id).dispatchEvent(event)

        return event
      }

      // It is to drag something
      function drag(id: string) {
        const event = new DragEvent('dragstart', {
          bubbles: true,
          cancelable: true
        })

        get(id).dispatchEvent(event)

        return event
      }

      it('should hear a finger that is held, and open no menu of the browser', () => {
        const { onPress } = show()

        expect(hold('link').defaultPrevented).toBe(true)
        expect(onPress).toHaveBeenCalledOnce()
        expect(hold('link', 'pen').defaultPrevented).toBe(true)
        expect(onPress).toHaveBeenCalledTimes(2)
      })

      it('should leave the menu of a mouse and of a key to the browser', () => {
        const { onPress } = show()

        expect(hold('link', 'mouse').defaultPrevented).toBe(false)
        expect(onPress).not.toHaveBeenCalled()
      })

      it('should not hear one that what is under it has taken', () => {
        const { onPress } = show()

        get('link').addEventListener('contextmenu', event => event.preventDefault())
        hold('link')

        expect(onPress).not.toHaveBeenCalled()
      })

      it('should leave a field and a slider in the area to the browser, and what has opened over it', () => {
        const { onPress } = show(`
          <div id="card">
            <input id="field">
            <input id="slider" type="range">
            <div popover><p id="item"></p></div>
            <dialog><p id="text"></p></dialog>
          </div>
        `)

        for (const id of ['field', 'slider', 'item', 'text']) {
          expect(hold(id).defaultPrevented).toBe(false)
        }

        expect(onPress).not.toHaveBeenCalled()
      })

      it('should hear one in an area that stands in a dialog', () => {
        const { onPress } = show('<dialog open><p id="card"></p></dialog>')

        hold('card')

        expect(onPress).toHaveBeenCalledOnce()
      })

      it('should have no word selected by a finger until it is stopped', () => {
        stubFinger()

        const { card, stop } = show()

        expect(getComputedStyle(card).userSelect).toBe('none')

        stop()

        expect(getComputedStyle(card).userSelect).toBe('auto')
      })

      it('should give back the styles that the element has itself', () => {
        stubFinger()

        const { card, stop } = show('<p id="card" style="user-select: all"></p>')

        stop()

        expect(getComputedStyle(card).userSelect).toBe('all')
      })

      it('should leave the words to a mouse', () => {
        const { card } = show()

        expect(getComputedStyle(card).userSelect).toBe('auto')
      })

      it('should hear none once stopped', () => {
        const { onPress, stop } = show()

        stop()

        expect(hold('link').defaultPrevented).toBe(false)
        expect(onPress).not.toHaveBeenCalled()
      })

      describe('on iOS, which does not tell of it', () => {
        beforeEach(() => {
          vi.spyOn(CSS, 'supports').mockReturnValue(true)
          vi.useFakeTimers({
            toFake: ['setTimeout', 'clearTimeout']
          })
        })

        afterEach(() => {
          vi.restoreAllMocks()
          vi.useRealTimers()
        })

        it('should hear a finger that has been there for half a second', () => {
          const { onPress } = show()

          touch(get('link'), 'touchstart', 0, [100])
          vi.advanceTimersByTime(499)

          expect(onPress).not.toHaveBeenCalled()

          vi.advanceTimersByTime(1)

          expect(onPress).toHaveBeenCalledOnce()
        })

        it('should let no press come after it', () => {
          show()
          touch(get('link'), 'touchstart', 0, [100])
          vi.advanceTimersByTime(500)

          expect(touch(get('link'), 'touchend', 600).defaultPrevented).toBe(true)
        })

        it('should leave a press as it is, one after it too', () => {
          const { onPress } = show()

          touch(get('link'), 'touchstart', 0, [100])
          vi.advanceTimersByTime(500)
          touch(get('link'), 'touchend', 600)
          touch(get('link'), 'touchstart', 1000, [100])
          vi.advanceTimersByTime(100)

          expect(touch(get('link'), 'touchend', 1100).defaultPrevented).toBe(false)

          vi.advanceTimersByTime(500)

          expect(onPress).toHaveBeenCalledOnce()
        })

        it('should hear one that shakes, and none that goes away', () => {
          const { onPress } = show()

          touch(get('link'), 'touchstart', 0, [100, 100])
          touch(get('link'), 'touchmove', 100, [107, 107])
          vi.advanceTimersByTime(500)

          expect(onPress).toHaveBeenCalledOnce()

          touch(get('link'), 'touchstart', 1000, [100, 100])
          touch(get('link'), 'touchmove', 1100, [111, 100])
          vi.advanceTimersByTime(500)

          expect(onPress).toHaveBeenCalledOnce()
        })

        it('should hear none once a second finger has come', () => {
          const { onPress } = show()

          touch(get('link'), 'touchstart', 0, [100])
          touch(get('link'), 'touchstart', 100, [100], [200])
          vi.advanceTimersByTime(500)

          expect(onPress).not.toHaveBeenCalled()
        })

        it('should hear none that the phone has taken', () => {
          const { onPress } = show()

          touch(get('link'), 'touchstart', 0, [100])
          touch(get('link'), 'touchcancel', 100)
          vi.advanceTimersByTime(500)

          expect(onPress).not.toHaveBeenCalled()
        })

        it('should let no press come after one that has changed what is under the finger', () => {
          const { card, onPress } = show()
          const link = get('link')

          onPress.mockImplementation(() => card.replaceChildren())
          touch(link, 'touchstart', 0, [100])
          vi.advanceTimersByTime(500)

          expect(touch(link, 'touchend', 600).defaultPrevented).toBe(true)
        })

        it('should hear one whose place has gone from the page, and none that goes away then', () => {
          const { card, onPress } = show()
          const link = get('link')

          touch(link, 'touchstart', 0, [100])
          card.replaceChildren()
          touch(link, 'touchmove', 100, [107])
          vi.advanceTimersByTime(500)

          expect(onPress).toHaveBeenCalledOnce()

          card.append(link)
          touch(link, 'touchstart', 1000, [100])
          card.replaceChildren()
          touch(link, 'touchmove', 1100, [111])
          vi.advanceTimersByTime(500)

          expect(onPress).toHaveBeenCalledOnce()
        })

        it('should hear none on a field', () => {
          const { onPress } = show('<div id="card"><input id="field"></div>')

          touch(get('field'), 'touchstart', 0, [100])
          vi.advanceTimersByTime(500)

          expect(onPress).not.toHaveBeenCalled()
        })

        it('should have nothing dragged by a finger, and leave that to a mouse', () => {
          show()
          touch(get('link'), 'touchstart', 0, [100])

          expect(drag('link').defaultPrevented).toBe(true)

          touch(get('link'), 'touchend', 100)

          expect(drag('link').defaultPrevented).toBe(false)
        })

        it('should hear none once stopped', () => {
          const { onPress, stop } = show()

          touch(get('link'), 'touchstart', 0, [100])
          stop()
          vi.advanceTimersByTime(500)

          expect(onPress).not.toHaveBeenCalled()
        })

        it('should let no press come after one that has stopped it, and leave the next ones', () => {
          stubFinger()

          const { card, onPress, stop } = show()

          onPress.mockImplementation(stop)
          touch(get('link'), 'touchstart', 0, [100])
          vi.advanceTimersByTime(500)

          expect(getComputedStyle(card).userSelect).toBe('none')
          expect(touch(get('link'), 'touchend', 600).defaultPrevented).toBe(true)
          expect(getComputedStyle(card).userSelect).toBe('auto')

          touch(get('link'), 'touchstart', 1000, [100])
          vi.advanceTimersByTime(500)

          expect(touch(get('link'), 'touchend', 1600).defaultPrevented).toBe(false)
          expect(onPress).toHaveBeenCalledOnce()
        })

        it('should stop with the finger when what was under it has gone from the page', () => {
          stubFinger()

          const { card, onPress, stop } = show()
          const link = get('link')

          onPress.mockImplementation(() => {
            card.replaceChildren()
            stop()
          })
          touch(link, 'touchstart', 0, [100])
          vi.advanceTimersByTime(500)
          touch(link, 'touchend', 600)

          expect(getComputedStyle(card).userSelect).toBe('auto')
        })
      })
    })
  })
})
