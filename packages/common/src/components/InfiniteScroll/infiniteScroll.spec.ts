import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  append,
  drawPage,
  get,
  scrollPage
} from '../../page.mock.ts'
import {
  watchEnd,
  watchFocus
} from './infiniteScroll.ts'

// How far under the foot of an area something is
function getDepth(id: string, foot = innerHeight) {
  return get(id).getBoundingClientRect().top - foot
}

describe('common', () => {
  describe('components', () => {
    describe('InfiniteScroll', () => {
      describe('infiniteScroll', () => {
        describe('watchEnd', () => {
          let stop = () => { /* None yet */ }

          beforeEach(async () => {
            // A little more than the page in it, as in a browser. Here the page is in a frame that is higher
            vi.stubGlobal('outerHeight', innerHeight + 100)
            await scrollPage(0)
          })

          afterEach(() => {
            stop()
            vi.unstubAllGlobals()
            document.body.replaceChildren()
          })

          // The end of a list, so many heights of the window under its foot
          function show(heights: number) {
            append(`
              <div id="list" style="block-size: ${(heights + 1) * innerHeight}px"></div>
              <div id="end">…</div>
              <div style="block-size: ${2 * innerHeight}px"></div>
            `)
          }

          function watch(ahead?: number) {
            const onNear = vi.fn()

            stop = watchEnd(get('end'), onNear, ahead)

            return onNear
          }

          it('should tell as the end comes near the window, before it is seen', async () => {
            show(1)

            const onNear = watch()

            await drawPage()
            await scrollPage(innerHeight * 0.4)

            expect(onNear).not.toHaveBeenCalled()

            await scrollPage(innerHeight * 0.6)

            expect(onNear).toHaveBeenCalledOnce()
            expect(getDepth('end')).toBeGreaterThan(0)
          })

          it('should tell from as far as it is told', async () => {
            show(1)

            const onNear = watch(1.5)

            await drawPage()

            expect(onNear).toHaveBeenCalledOnce()
          })

          it('should tell at once of an end that is near already', async () => {
            show(-0.5)

            const onNear = watch()

            await drawPage()

            expect(onNear).toHaveBeenCalledOnce()
          })

          it('should tell once', async () => {
            show(1)

            const onNear = watch()

            await scrollPage(innerHeight)
            await scrollPage(0)
            await scrollPage(innerHeight)

            expect(onNear).toHaveBeenCalledOnce()
          })

          it('should tell as it comes near the foot of a box that scrolls', async () => {
            append(`
              <div id="box" style="block-size: 200px; overflow: auto">
                <div style="block-size: 600px"></div>
                <div id="end">…</div>
              </div>
            `)

            const onNear = watch()

            get('box').scrollTop = 280
            await drawPage()

            expect(onNear).not.toHaveBeenCalled()

            get('box').scrollTop = 320
            await drawPage()

            expect(onNear).toHaveBeenCalledOnce()
            expect(getDepth('end', get('box').getBoundingClientRect().bottom)).toBeGreaterThan(0)
          })

          it('should tell from as far where something cuts the box, as a dialog with `overflow: clip` does', async () => {
            // On a phone a box of `100vh` is higher than the window, and as high as the screen where nothing else is on it
            for (const height of [200, outerHeight]) {
              document.body.innerHTML = `
                <div style="overflow: clip">
                  <div id="box" style="block-size: ${height}px; overflow: auto">
                    <div style="block-size: ${2 * height}px"></div>
                    <div id="end">…</div>
                  </div>
                </div>
              `

              const onNear = watch()

              get('box').scrollTop = height * 0.4
              await drawPage()

              expect(onNear).not.toHaveBeenCalled()

              get('box').scrollTop = height * 0.6
              await drawPage()

              expect(onNear).toHaveBeenCalledOnce()
            }
          })

          it('should pass over what only cuts its sides, to the window or to the box round it', async () => {
            const list = `
              <div style="overflow-x: hidden">
                <div style="block-size: ${2 * innerHeight}px"></div>
                <div id="end">…</div>
              </div>
            `

            append(`${list}<div style="block-size: ${2 * innerHeight}px"></div>`)

            const onNear = watch()

            await scrollPage(innerHeight * 0.4)

            expect(onNear).not.toHaveBeenCalled()

            await scrollPage(innerHeight * 0.6)

            expect(onNear).toHaveBeenCalledOnce()

            document.body.innerHTML = `
              <div style="overflow: clip">
                <div id="box" style="block-size: 200px; overflow: auto">${list}</div>
              </div>
            `

            const onNearBox = watch()

            get('box').scrollTop = 2 * innerHeight - 320
            await drawPage()

            expect(onNearBox).not.toHaveBeenCalled()

            get('box').scrollTop = 2 * innerHeight - 280
            await drawPage()

            expect(onNearBox).toHaveBeenCalledOnce()
          })

          it('should go by no box round what is out of its flow, such as a popover that shows all it holds', async () => {
            document.body.innerHTML = `
              <div style="block-size: 200px; overflow: auto">
                <div id="popover" popover="manual" style="overflow: visible">
                  <div id="end">…</div>
                </div>
              </div>
            `
            get('popover').showPopover()

            const onNear = watch()

            await drawPage()

            expect(onNear).toHaveBeenCalledOnce()
          })

          it('should tell of the end in a dialog that opens later', async () => {
            document.body.innerHTML = `
              <div style="block-size: 200px; overflow: auto">
                <dialog id="dialog">
                  <div id="end">…</div>
                </dialog>
              </div>
            `

            const onNear = watch()

            await drawPage()

            expect(onNear).not.toHaveBeenCalled()

            get<HTMLDialogElement>('dialog').showModal()
            await drawPage()

            expect(onNear).toHaveBeenCalledOnce()
          })

          it('should go by the window whatever is told to `body`, and by a `body` that scrolls itself', async () => {
            show(1)
            append('<style>html, body { block-size: 100% } body { overflow-y: scroll }</style>')

            const onNear = watch()

            await drawPage()

            expect(onNear).not.toHaveBeenCalled()

            await scrollPage(innerHeight * 0.6)

            expect(onNear).toHaveBeenCalledOnce()

            await scrollPage(0)
            append('<style>html { overflow: hidden }</style>')

            const onNearBody = watch()

            await drawPage()

            expect(onNearBody).not.toHaveBeenCalled()

            document.body.scrollTop = innerHeight * 0.6
            await drawPage()

            expect(onNearBody).toHaveBeenCalledOnce()
          })

          it('should tell nothing once stopped', async () => {
            show(1)

            const onNear = watch()

            await drawPage()
            stop()
            await scrollPage(innerHeight)

            expect(onNear).not.toHaveBeenCalled()
          })
        })

        describe('watchFocus', () => {
          let stop = () => { /* None yet */ }

          beforeEach(() => scrollPage(0))

          afterEach(() => {
            stop()
            document.body.replaceChildren()
          })

          // A list and its end, with a button that asks again
          function show(rows: string, end = '<div id="end"><button id="retry">Try again</button></div>') {
            append(`
              <a id="header" href="#header">All plants</a>
              <ul id="list">${rows}</ul>
              ${end}
              <a id="footer" href="#footer">About</a>
            `)
            stop = watchFocus(get('end'))
          }

          // The button goes with its press
          async function retry() {
            get('retry').remove()
            await drawPage()
          }

          function getFocused() {
            return document.activeElement?.id
          }

          it('should hand focus on to the last link or button of the last row, and so to the rows that come', async () => {
            show(`
              <li><a id="basil" href="#basil">Basil</a></li>
              <li><a id="mint" href="#mint">Mint</a> <button id="water">Water</button></li>
            `)
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('water')

            get('list').insertAdjacentHTML('beforeend', '<li><a id="sage" href="#sage">Sage</a></li>')
            await userEvent.tab()

            expect(getFocused()).toBe('sage')
          })

          it('should hand it on to the last row when there is none in that', async () => {
            show('<li><a href="#basil">Basil</a></li><li id="mint">Mint</li>')
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('mint')
          })

          it('should hand it on to a list with no rows yet', async () => {
            show('')
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('list')
          })

          it('should pass over a button that takes no focus', async () => {
            show(`
              <li>
                <a id="mint" href="#mint">Mint</a>
                <button tabindex="-1">Water</button>
                <button disabled>Move</button>
                <button hidden>Remove</button>
              </li>
            `)
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('mint')
          })

          it('should hand it on to any other control, such as a checkbox', async () => {
            show('<li><label><input id="mint" type="checkbox"> Mint</label></li>')
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('mint')
          })

          it('should pass over a field, which would raise the on-screen keyboard', async () => {
            show('<li><button id="water">Water</button><input id="amount"></li>')
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('water')
          })

          it('should find the list from an end that is alone in a box', async () => {
            show(
              '<li><a id="mint" href="#mint">Mint</a></li>',
              '<footer><div><div id="end"><button id="retry">Try again</button></div></div></footer>'
            )
            get('retry').focus()
            await retry()

            expect(getFocused()).toBe('mint')
          })

          it('should hand it on from the row that was the last as focus came', async () => {
            show('<li><a id="mint" href="#mint">Mint</a></li>')
            get('retry').focus()
            get('list').insertAdjacentHTML('beforeend', '<li><a href="#sage">Sage</a></li>')
            await retry()

            expect(getFocused()).toBe('mint')
          })

          it('should hand it on as the end itself goes', async () => {
            show('<li><a id="mint" href="#mint">Mint</a></li>')
            get('retry').focus()
            stop()
            get('end').remove()
            await drawPage()

            expect(getFocused()).toBe('mint')
          })

          it('should not take it back once a person has left the row', async () => {
            show('<li><a id="mint" href="#mint">Mint</a></li>')
            get('retry').focus()
            await retry()
            get('mint').blur()
            get('end').append('Loading more…')
            await drawPage()

            expect(document.activeElement).toBe(document.body)
          })

          it('should leave focus where it is elsewhere, and to nobody when nobody has had it', async () => {
            show('<li><a href="#mint">Mint</a></li>')
            await retry()

            expect(document.activeElement).toBe(document.body)

            get('end').innerHTML = '<button id="retry">Try again</button>'
            get('retry').focus()
            get('footer').focus()
            await retry()
            stop()
            get('end').remove()
            await drawPage()

            expect(getFocused()).toBe('footer')
          })

          it('should bring the row into sight for the keyboard, and keep the place of a pointer', async () => {
            const tall = 2 * innerHeight
            const end = `
              <div id="end" style="padding-block-start: ${tall}px"><button id="retry">Try again</button></div>
              <div style="block-size: ${tall}px"></div>
            `

            show('<li><a id="mint" href="#mint">Mint</a></li>', end)
            await userEvent.click(get('retry'))

            const top = scrollY

            await retry()

            expect(getFocused()).toBe('mint')
            expect(scrollY).toBe(top)

            get('end').innerHTML = '<button id="retry">Try again</button>'
            await userEvent.tab()

            expect(getFocused()).toBe('retry')

            await retry()

            expect(getFocused()).toBe('mint')
            expect(scrollY).toBeLessThan(top)
          })
        })
      })
    })
  })
})
