import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  append,
  drawPage,
  get,
  scrollPage
} from '../../page.mock.ts'
import { watchEnd } from './infiniteScroll.ts'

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

          beforeEach(() => scrollPage(0))

          afterEach(() => {
            stop()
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

          it('should tell nothing once stopped', async () => {
            show(1)

            const onNear = watch()

            await drawPage()
            stop()
            await scrollPage(innerHeight)

            expect(onNear).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
