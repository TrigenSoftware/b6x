import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi
} from 'vitest'
import {
  append,
  drawPage,
  get
} from '../../page.mock.ts'
import { touch } from '../../touch.mock.ts'
import {
  type ZoomOptions,
  watchZoom
} from './zoomArea.ts'
import styles from './ZoomArea.module.css'

function drawPhoto(size: string) {
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${size}/>`)}`
}

describe('common', () => {
  describe('components', () => {
    describe('ZoomArea', () => {
      describe('zoomArea', () => {
        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('watchZoom', () => {
          // An area of 400 by 300 pixels in a dialog, with a picture as wide and 200 pixels high in the middle.
          // However the application scrolls it, the picture is moved at once
          function show(
            options: ZoomOptions = {},
            picture = '<div id="picture" style="inline-size: 400px; block-size: 200px"></div>'
          ) {
            append(`
              <dialog id="dialog" style="inset: 0; margin: 0; padding: 0; border: 0">
                <div id="area" class="${styles.root} custom" style="inline-size: 400px; block-size: 300px; scroll-behavior: smooth">
                  ${picture}
                </div>
              </dialog>
            `)
            get<HTMLDialogElement>('dialog').showModal()

            const area = get('area')
            const stop = watchZoom(area, () => options)

            onTestFinished(stop)

            return {
              area,
              stop
            }
          }

          // The place and the size of the picture in the area
          function getPicture() {
            const { left, top, width, height } = get('picture').getBoundingClientRect()

            return [left, top, width, height].map(Math.round)
          }

          function press(key: string, options?: KeyboardEventInit) {
            const event = new KeyboardEvent('keydown', {
              key,
              bubbles: true,
              cancelable: true,
              ...options
            })

            get('dialog').dispatchEvent(event)

            return event.defaultPrevented
          }

          function point(
            type: string,
            clientX: number,
            clientY: number,
            options?: PointerEventInit,
            target = get('picture')
          ) {
            const event = new PointerEvent(type, {
              pointerType: 'mouse',
              pointerId: 1,
              isPrimary: true,
              bubbles: true,
              cancelable: true,
              clientX,
              clientY,
              ...options
            })

            target.dispatchEvent(event)

            return event
          }

          // A mouse presses twice at a point of the window
          function pressTwice(clientX: number, clientY: number) {
            point('pointerup', clientX, clientY)
            point('dblclick', clientX, clientY)
          }

          function turnWheel(deltaY: number, options?: WheelEventInit) {
            const event = new WheelEvent('wheel', {
              bubbles: true,
              cancelable: true,
              clientX: 200,
              clientY: 150,
              deltaY,
              ...options
            })

            get('picture').dispatchEvent(event)

            return event.defaultPrevented
          }

          it('should show the picture whole in the middle', () => {
            const { area } = show()

            expect(getPicture()).toEqual([0, 50, 400, 200])
            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should show it in its proportions, whatever the attributes of the image say', async () => {
            const { area } = show()
            const showPhoto = async (size: string) => {
              area.innerHTML = `<img id="picture" alt="" ${size} src="${drawPhoto(size)}">`
              await get<HTMLImageElement>('picture').decode()
            }

            await showPhoto('width="200" height="600"')

            expect(getPicture()).toEqual([150, 0, 100, 300])

            await showPhoto('width="800" height="200"')

            expect(getPicture()).toEqual([0, 100, 400, 100])
          })

          it('should show and zoom the image of a `<picture>`, in the format that is taken', async () => {
            const { area } = show({}, '')
            const showPhoto = async (size: string) => {
              area.innerHTML = `
                <picture>
                  <source type="image/none" srcset="${drawPhoto('width="100" height="100"')}">
                  <source type="image/svg+xml" srcset="${drawPhoto(size)}">
                  <img id="picture" alt="" src="${drawPhoto('width="100" height="100"')}">
                </picture>
              `
              await get<HTMLImageElement>('picture').decode()
            }

            await showPhoto('width="200" height="600"')

            expect(getPicture()).toEqual([150, 0, 100, 300])

            await showPhoto('width="80" height="40"')

            expect(getPicture()).toEqual([160, 130, 80, 40])

            await showPhoto('width="800" height="200"')

            expect(getPicture()).toEqual([0, 100, 400, 100])

            pressTwice(200, 150)

            expect(getPicture()).toEqual([-300, 25, 1000, 250])
            expect(area.scrollWidth).toBe(1000)
            expect(area).toHaveAttribute('data-zoomed')
          })

          it('should leave a `<picture>` hidden', () => {
            show({}, `
              <picture hidden>
                <img id="picture" alt="" src="${drawPhoto('width="800" height="200"')}">
              </picture>
            `)

            expect(get('picture').checkVisibility()).toBe(false)
          })

          it('should zoom it by two fingers, and lay it out as large once they are gone', () => {
            const { area } = show()

            touch(get('picture'), 'touchstart', 0, [150, 150], [150, 250])
            touch(get('picture'), 'touchmove', 16, [150, 100], [150, 300])

            // Drawn alone, on a layer of its own: to lay it out at each step would take too long
            expect(getPicture()).toEqual([-200, -50, 800, 400])
            expect(get('picture').offsetWidth).toBe(400)
            expect(get('picture').style.willChange).toBe('scale, translate')

            touch(get('picture'), 'touchend', 32)

            expect(getPicture()).toEqual([-200, -50, 800, 400])
            expect(get('picture').offsetWidth).toBe(800)
            expect(get('picture').style.scale).toBe('')
            expect(get('picture').style.willChange).toBe('')
            expect([area.scrollLeft, area.scrollTop]).toEqual([200, 50])
            expect(area).toHaveAttribute('data-zoomed')
          })

          it('should keep the point that the fingers have taken between them', () => {
            show()
            // A quarter of its width and of its height from its corner
            touch(get('picture'), 'touchstart', 0, [100, 50], [100, 150])
            touch(get('picture'), 'touchmove', 16, [120, 20], [120, 220])

            const [left, top, width, height] = getPicture()

            expect([left + width / 4, top + height / 4]).toEqual([120, 120])
          })

          it('should follow them past its limits, and come back within these', () => {
            const { area } = show()

            touch(get('picture'), 'touchstart', 0, [150, 190], [150, 210])
            touch(get('picture'), 'touchmove', 16, [150, 100], [150, 300])

            expect(getPicture()).toEqual([-1800, -850, 4000, 2000])

            touch(get('picture'), 'touchend', 32)

            expect(getPicture()).toEqual([-600, -250, 1600, 800])

            touch(get('picture'), 'touchstart', 48, [150, 100], [150, 300])
            touch(get('picture'), 'touchmove', 64, [150, 195], [150, 205])

            expect(getPicture()).toEqual([160, 130, 80, 40])

            touch(get('picture'), 'touchend', 80)

            expect(getPicture()).toEqual([0, 50, 400, 200])
            expect(get('picture').style.cssText).toBe('inline-size: 400px; block-size: 200px;')
            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should let them make it as large and as small as the application says', () => {
            const { area } = show({
              minZoom: 0.5,
              maxZoom: 10
            })

            touch(get('picture'), 'touchstart', 0, [150, 190], [150, 210])
            touch(get('picture'), 'touchmove', 16, [150, 0], [150, 400])
            touch(get('picture'), 'touchend', 32)

            expect(getPicture()).toEqual([-1800, -850, 4000, 2000])
            expect(area).toHaveAttribute('data-zoomed')

            touch(get('picture'), 'touchstart', 48, [150, 0], [150, 400])
            touch(get('picture'), 'touchmove', 64, [150, 195], [150, 205])
            touch(get('picture'), 'touchend', 80)

            // In the middle, as when it is whole, and the finger is not its own there
            expect(getPicture()).toEqual([100, 100, 200, 100])
            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should make it smaller whatever size the application gives it', () => {
            show({
              minZoom: 0.5
            })
            append('<style>#picture { min-inline-size: 100%; min-block-size: 200px }</style>')
            touch(get('picture'), 'touchstart', 0, [150, 100], [150, 300])
            touch(get('picture'), 'touchmove', 16, [150, 150], [150, 250])
            touch(get('picture'), 'touchend', 32)

            expect(getPicture()).toEqual([100, 100, 200, 100])
          })

          it('should leave no gap at an edge, and keep it in the middle where it is smaller than the area', () => {
            show()
            pressTwice(0, 150)

            expect(getPicture()).toEqual([0, -100, 1000, 500])

            pressTwice(0, 150)
            turnWheel(-20, {
              ctrlKey: true
            })

            // 244 pixels high
            expect(getPicture()).toEqual([-44, 28, 489, 244])
          })

          it('should go straight to where it rests, and not past its edges', () => {
            show()
            append('<style>#picture { transition: scale 1s, translate 1s }</style>')
            touch(get('picture'), 'touchstart', 0, [150, 150], [150, 250])
            touch(get('picture'), 'touchmove', 16, [250, 400], [250, 600])

            expect(getPicture()).toEqual([100, 50, 800, 400])

            touch(get('picture'), 'touchend', 32)

            for (const animation of get('picture').getAnimations()) {
              animation.finish()
            }

            // As it is drawn there, before it is laid out
            expect(getPicture()).toEqual([0, 0, 800, 400])
            expect(get('picture').offsetWidth).toBe(400)
          })

          it('should zoom it in and out by a double press', () => {
            const { area } = show()

            pressTwice(200, 150)

            expect(getPicture()).toEqual([-300, -100, 1000, 500])

            pressTwice(100, 100)

            expect(getPicture()).toEqual([0, 50, 400, 200])
            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should zoom it by a double press as the application says, within its limits', () => {
            const options: ZoomOptions = {
              doublePressZoom: 3
            }

            show(options)
            pressTwice(200, 150)

            expect(getPicture()[2]).toBe(1200)

            // They change with no word of it, and it stays as it is
            options.maxZoom = 2

            expect(getPicture()[2]).toBe(1200)

            pressTwice(200, 150)
            pressTwice(200, 150)

            expect(getPicture()[2]).toBe(800)
          })

          it('should make it whole again by a double press where it is smaller', () => {
            show({
              minZoom: 0.25
            })
            touch(get('picture'), 'touchstart', 0, [150, 100], [150, 300])
            touch(get('picture'), 'touchmove', 16, [150, 190], [150, 210])
            touch(get('picture'), 'touchend', 32)

            expect(getPicture()[2]).toBe(100)

            pressTwice(200, 150)

            expect(getPicture()).toEqual([0, 50, 400, 200])
            expect(get('picture').style.cssText).toBe('inline-size: 400px; block-size: 200px;')
          })

          it('should zoom it about the middle by plus and minus', async () => {
            const { area } = show()

            await drawPage()
            press('+')

            expect(getPicture()).toEqual([-200, -50, 800, 400])

            press('=')
            press('+')

            expect(getPicture()).toEqual([-600, -250, 1600, 800])

            press('-')
            press('-')
            press('-')

            expect(getPicture()).toEqual([0, 50, 400, 200])
            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should not go past the whole size by a key', async () => {
            show({
              minZoom: 0.7
            })
            await drawPage()
            pressTwice(200, 150)
            press('-')

            expect(getPicture()[2]).toBe(500)

            press('-')

            expect(getPicture()[2]).toBe(400)

            press('-')

            expect(getPicture()[2]).toBe(280)

            press('+')

            expect(getPicture()[2]).toBe(400)

            press('+')

            expect(getPicture()[2]).toBe(800)
          })

          it('should leave a key to the area that is in sight, and to what else takes it', async () => {
            const { area } = show()

            area.insertAdjacentHTML('afterend', '<input id="name">')
            await drawPage()
            get('name').dispatchEvent(new KeyboardEvent('keydown', {
              key: '+',
              bubbles: true
            }))

            expect(area).not.toHaveAttribute('data-zoomed')

            area.style.translate = '-300px'
            await drawPage()
            press('+')

            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should zoom it by a wheel with Ctrl, a notch of a mouse no more than a trackpad', () => {
            const { area } = show()

            expect(turnWheel(-20)).toBe(false)
            expect(area).not.toHaveAttribute('data-zoomed')
            expect(turnWheel(-10, {
              ctrlKey: true
            })).toBe(true)
            expect(getPicture()[2]).toBe(442)

            turnWheel(-120, {
              ctrlKey: true
            })

            expect(getPicture()[2]).toBe(597)

            turnWheel(120, {
              ctrlKey: true
            })

            expect(getPicture()[2]).toBe(442)
          })

          it('should be whole again as a wheel is turned back as far', () => {
            const { area } = show()

            // The numbers come out a hair larger than whole
            for (const deltaY of [-120, -120, -120, -120, 120, 120, 120, 120]) {
              turnWheel(deltaY, {
                ctrlKey: true
              })
            }

            expect(area).not.toHaveAttribute('data-zoomed')

            pressTwice(200, 150)

            expect(area).toHaveAttribute('data-zoomed')
          })

          it('should move it by the arrows once it is zoomed in, and leave these at its edge', async () => {
            show()
            await drawPage()

            expect(press('ArrowRight')).toBe(false)
            expect(press('ArrowRight', {
              repeat: true
            })).toBe(false)

            press('+')

            expect(press('ArrowRight')).toBe(true)
            expect(press('ArrowUp')).toBe(true)
            expect(getPicture()).toEqual([-280, 0, 800, 400])

            press('ArrowRight')
            press('ArrowRight')

            expect(getPicture()).toEqual([-400, 0, 800, 400])
            // One that is held since before does not go on to a carousel around
            expect(press('ArrowRight', {
              repeat: true
            })).toBe(true)
            expect(press('ArrowRight')).toBe(false)
          })

          it('should move it by the arrows on its way too', async () => {
            show()
            append('<style>#picture { transition: scale 1s, translate 1s }</style>')
            await drawPage()
            press('+')
            press('ArrowRight')

            expect(getPicture()).toEqual([-280, -50, 800, 400])
          })

          it('should leave the arrows where it is smaller than whole', async () => {
            show({
              minZoom: 0.5
            })
            await drawPage()
            press('-')

            expect(press('ArrowRight')).toBe(false)
            expect(press('ArrowRight', {
              repeat: true
            })).toBe(false)
          })

          it('should let a mouse move it once it is zoomed in, and take the end of that for no press', () => {
            const { area } = show()
            const onClick = vi.fn()

            area.addEventListener('click', onClick)

            // The pointer of an event made by a script cannot be captured
            area.setPointerCapture = vi.fn()

            // While it is whole, the drag is that of the browser
            point('pointerdown', 200, 150)

            expect(point('dragstart', 200, 150).defaultPrevented).toBe(false)

            press('+')
            pressTwice(200, 150)
            point('pointerdown', 200, 150)

            expect(point('dragstart', 200, 150).defaultPrevented).toBe(true)

            point('pointermove', 202, 150, {
              buttons: 1
            })

            expect(getPicture()).toEqual([-300, -100, 1000, 500])
            expect(area.setPointerCapture).not.toHaveBeenCalled()

            point('pointermove', 260, 130, {
              buttons: 1
            })

            expect(getPicture()).toEqual([-240, -120, 1000, 500])
            expect(area.setPointerCapture).toHaveBeenCalledWith(1)

            // By any step now
            point('pointermove', 261, 130, {
              buttons: 1
            })

            expect(getPicture()).toEqual([-239, -120, 1000, 500])

            point('pointerup', 261, 130)
            point('click', 261, 130)

            expect(onClick).not.toHaveBeenCalled()

            // Let go of, it stays
            point('pointermove', 200, 150)

            expect(getPicture()).toEqual([-239, -120, 1000, 500])

            // A key that presses what is in it has no pointer
            get('picture').click()

            expect(onClick).toHaveBeenCalledOnce()
          })

          it('should take a press for a press after a drag that ended elsewhere', () => {
            const { area } = show()
            const onClick = vi.fn()

            area.addEventListener('click', onClick)

            area.setPointerCapture = () => {}

            pressTwice(200, 150)
            point('pointerdown', 200, 150)
            point('pointermove', 260, 130, {
              buttons: 1
            })
            point('pointerdown', 200, 150)
            point('pointerup', 200, 150)
            point('click', 200, 150)

            expect(onClick).toHaveBeenCalledOnce()
          })

          it('should take no press on itself from a mouse that has gone, though the picture is whole', () => {
            const { area } = show()
            const onClick = vi.fn()
            // From the dark above the picture, and there and back: the browser tells the area of the press
            const go = (clientX: number, clientY: number, end = clientY) => {
              point('pointerdown', 200, 20, undefined, area)
              point('pointermove', clientX, clientY, {
                buttons: 1
              })
              point('pointermove', clientX, end, {
                buttons: 1
              })
              point('pointerup', clientX, end)
              point('click', clientX, end, undefined, area)
            }

            area.addEventListener('click', onClick)
            area.setPointerCapture = vi.fn()

            go(200, 150)
            go(260, 20)
            go(200, 150, 20)

            expect(onClick).not.toHaveBeenCalled()
            // It is not dragged, and a press on what is in it comes to that
            expect(area.setPointerCapture).not.toHaveBeenCalled()

            // As the hand trembles
            go(203, 20)

            expect(onClick).toHaveBeenCalledOnce()
          })

          it('should let a button in it be pressed wherever on it the mouse has gone', () => {
            const { area } = show({}, `
              <div id="picture" style="inline-size: 400px; block-size: 200px"></div>
              <button id="button"></button>
            `)
            const button = get('button')
            const onClick = vi.fn()

            button.addEventListener('click', onClick)
            area.setPointerCapture = vi.fn()

            point('pointerdown', 200, 280, undefined, button)
            point('pointermove', 220, 280, {
              buttons: 1
            }, button)
            point('click', 220, 280, undefined, button)

            expect(onClick).toHaveBeenCalledOnce()
          })

          it('should not drag a picture that a wheel has made larger under a pressed mouse', () => {
            const { area } = show()

            area.setPointerCapture = vi.fn()

            point('pointerdown', 200, 150)
            turnWheel(-30, {
              ctrlKey: true
            })
            point('pointermove', 210, 150, {
              buttons: 1
            })

            expect(getPicture()).toEqual([-70, 15, 540, 270])
          })

          it('should leave it to a finger, and to the other buttons of a mouse', () => {
            const { area } = show()
            const drag = (options: PointerEventInit) => {
              point('pointerdown', 200, 150, options)
              point('pointermove', 260, 130, {
                ...options,
                buttons: 1
              })

              return getPicture()
            }

            area.setPointerCapture = () => {}

            pressTwice(200, 150)

            expect(drag({
              pointerType: 'touch'
            })).toEqual([-300, -100, 1000, 500])
            expect(drag({
              button: 2
            })).toEqual([-300, -100, 1000, 500])
          })

          it('should be whole again once it is out of sight, or of another size', async () => {
            const { area } = show()

            await drawPage()
            press('+')
            // A quarter of it is still in sight
            area.style.translate = '-300px'
            await drawPage()

            expect(area).toHaveAttribute('data-zoomed')

            area.style.translate = '-500px'
            await drawPage()

            expect(area).not.toHaveAttribute('data-zoomed')

            area.style.translate = ''
            await drawPage()
            press('+')

            expect(area).toHaveAttribute('data-zoomed')

            area.style.inlineSize = '500px'
            await drawPage()

            expect(area).not.toHaveAttribute('data-zoomed')
            expect(getPicture()).toEqual([50, 50, 400, 200])
          })

          it('should be whole again on its way too', async () => {
            const { area } = show()

            append('<style>#picture { transition: scale 1s, translate 1s }</style>')
            await drawPage()
            press('+')
            area.style.translate = '-500px'
            await drawPage()

            expect(area).not.toHaveAttribute('data-zoomed')
          })

          it('should be whole again from smaller too', async () => {
            const { area } = show({
              minZoom: 0.5
            })

            await drawPage()
            press('-')

            expect(getPicture()).toEqual([100, 100, 200, 100])

            area.style.translate = '-500px'
            await drawPage()
            area.style.translate = ''

            expect(getPicture()).toEqual([0, 50, 400, 200])
          })

          it('should be whole again once it is hidden', async () => {
            const { area } = show()

            await drawPage()
            press('+')
            area.style.display = 'none'
            await drawPage()

            expect(area).not.toHaveAttribute('data-zoomed')

            area.style.display = ''

            expect(getPicture()).toEqual([0, 50, 400, 200])
          })

          it('should stay zoomed in as the scrollbars of the application come', async () => {
            const { area } = show()

            area.style.scrollbarWidth = 'auto'
            await drawPage()
            press('+')
            await drawPage()

            expect(area.clientWidth).toBeLessThan(400)
            expect(area).toHaveAttribute('data-zoomed')
          })

          it('should go there by the transition of the application, and lay it out after that', async () => {
            const { area } = show()

            append('<style>#picture { transition: scale 100ms, translate 100ms }</style>')
            await drawPage()
            pressTwice(200, 150)

            expect(area).toHaveAttribute('data-zoomed')
            expect(getPicture()[2]).toBeLessThan(500)

            await vi.waitFor(() => expect(get('picture').offsetWidth).toBe(1000))

            expect(getPicture()).toEqual([-300, -100, 1000, 500])
          })

          it('should be there at once when it is taken again on its way', async () => {
            show()
            append('<style>#picture { transition: scale 1s, translate 1s }</style>')
            await drawPage()
            pressTwice(200, 150)
            touch(get('picture'), 'touchstart', 0, [150, 150], [150, 250])

            expect(getPicture()).toEqual([-300, -100, 1000, 500])

            touch(get('picture'), 'touchmove', 16, [150, 175], [150, 225])

            expect(getPicture()).toEqual([-50, 25, 500, 250])

            // The motion that it has not finished says nothing any more
            await drawPage()
            touch(get('picture'), 'touchmove', 32, [150, 150], [150, 250])

            expect(getPicture()).toEqual([-300, -100, 1000, 500])
          })

          it('should not wait for a motion of the picture that never ends', async () => {
            show()
            append(`
              <style>
                @keyframes pulse { to { opacity: 0.5 } }
                #picture { transition: scale 100ms; animation: pulse 1s infinite }
              </style>
            `)
            await drawPage()
            pressTwice(200, 150)

            await vi.waitFor(() => expect(get('picture').offsetWidth).toBe(1000))
          })

          it('should keep the point where the words go from right to left too', () => {
            const { area } = show()

            area.dir = 'rtl'
            pressTwice(100, 100)

            // It stood at a quarter of both sides
            expect(getPicture()).toEqual([-150, -25, 1000, 500])
          })

          it('should leave alone a picture that has not loaded, and an area with none', () => {
            const { area } = show({}, '<img id="picture" alt="">')

            pressTwice(200, 150)

            expect(area).not.toHaveAttribute('data-zoomed')

            get('picture').remove()
            touch(area, 'touchstart', 0, [150, 150], [150, 250])

            expect(touch(area, 'touchmove', 16, [150, 100], [150, 300]).defaultPrevented).toBe(false)
          })

          it('should hear nothing once stopped', async () => {
            const {
              area,
              stop
            } = show()

            await drawPage()
            press('+')
            stop()
            press('+')
            pressTwice(200, 150)
            turnWheel(-20, {
              ctrlKey: true
            })
            touch(get('picture'), 'touchstart', 0, [150, 150], [150, 250])
            touch(get('picture'), 'touchmove', 16, [150, 100], [150, 300])
            point('pointerdown', 200, 150)
            point('pointermove', 260, 130, {
              buttons: 1
            })

            expect(getPicture()).toEqual([-200, -50, 800, 400])

            area.style.inlineSize = '500px'
            await drawPage()
            area.style.translate = '-600px'
            await drawPage()

            expect(area).toHaveAttribute('data-zoomed')
          })
        })
      })
    })
  })
})
