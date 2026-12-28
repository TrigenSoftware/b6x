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
  get
} from '../../page.mock.ts'
import { watchTooltip } from './tooltip.ts'
import styles from './Tooltip.module.css'

const DELAY = 100
// Longer than the delay
const MOMENT = 200
// Longer than a mouse may take over the gap
const LONG = 400
let stops: (() => void)[] = []

function wait(time = MOMENT) {
  return new Promise(resolve => setTimeout(resolve, time))
}

function isShown(id: string) {
  return get(`${id}-tooltip`).matches(':popover-open:not([data-hiding])')
}

function hover(id: string) {
  return userEvent.hover(get(id))
}

// By a script, where the time counts: a driver takes one of its own for each move
function point(id: string, type: 'pointerenter' | 'pointerleave', pointerType = 'mouse') {
  get(id).dispatchEvent(new PointerEvent(type, {
    pointerType
  }))
}

describe('common', () => {
  describe('components', () => {
    describe('Tooltip', () => {
      describe('tooltip', () => {
        describe('watchTooltip', () => {
          beforeEach(async () => {
            append(`
              <style>
                .fading { transition: opacity 400ms }
                .fading[data-hiding] { opacity: 0 }
                button { display: block; margin: 40px }
              </style>
              <button id="outside">Outside</button>
              <button id="water">Water</button>
              <div id="water-tooltip" popover="manual">Water</div>
              <button id="move">Move</button>
              <div id="move-tooltip" popover="manual">Move</div>
            `)
            await hover('outside')
            await userEvent.keyboard('{Shift}')
            // The one before it, in another spec, is not of a moment ago
            await wait()
            stops = ['water', 'move'].map(id => watchTooltip(get(`${id}-tooltip`), get(id), DELAY))
          })

          afterEach(() => {
            for (const stop of stops) {
              stop()
            }

            document.body.replaceChildren()
          })

          it('should show it once a mouse has rested on the control', async () => {
            point('water', 'pointerenter')
            await wait(0)

            expect(isShown('water')).toBe(false)

            await wait()

            expect(isShown('water')).toBe(true)
          })

          it('should show none to a mouse that passes by', async () => {
            point('water', 'pointerenter')
            point('water', 'pointerleave')
            await wait()

            expect(isShown('water')).toBe(false)
          })

          it('should show none under a finger', async () => {
            point('water', 'pointerenter', 'touch')
            await wait()

            expect(isShown('water')).toBe(false)
          })

          it('should show that of the next control at once, and one at a time', async () => {
            await hover('water')
            await wait()
            await hover('move')
            await wait(0)

            expect(isShown('move')).toBe(true)
            expect(isShown('water')).toBe(false)
          })

          it('should stay while a slow mouse goes over the gap to it', async () => {
            point('water', 'pointerenter')
            await wait()
            point('water', 'pointerleave')
            await wait()

            expect(isShown('water')).toBe(true)

            point('water-tooltip', 'pointerenter')
            await wait(LONG)

            expect(isShown('water')).toBe(true)

            point('water-tooltip', 'pointerleave')
            await wait(LONG)

            expect(isShown('water')).toBe(false)
          })

          it('should show it at once as the keyboard moves focus to the control', async () => {
            get('outside').focus()
            await userEvent.keyboard('{Tab}')
            await wait(0)

            expect(isShown('water')).toBe(true)

            await userEvent.keyboard('{Tab}')
            await wait(0)

            expect(isShown('water')).toBe(false)
            expect(isShown('move')).toBe(true)
          })

          it('should show none as focus comes in another way', async () => {
            get('water').focus()
            await wait()

            expect(isShown('water')).toBe(false)

            // As a dialog that Escape has closed gives it back
            get('outside').focus()
            await userEvent.keyboard('{Tab}{Escape}')
            get('move').focus()
            await wait()

            expect(isShown('move')).toBe(false)

            // As a dialog that a press opens takes it
            await userEvent.keyboard('{Tab}')
            await userEvent.click(get('outside'))
            get('water').focus()
            await wait()

            expect(isShown('water')).toBe(false)
          })

          it('should stay for focus as the mouse leaves', async () => {
            get('outside').focus()
            await userEvent.keyboard('{Tab}')
            await hover('water')
            await hover('outside')
            await wait(LONG)

            expect(isShown('water')).toBe(true)

            get('water').blur()

            expect(isShown('water')).toBe(false)
          })

          it('should hide it at a press, and show none after a press before it', async () => {
            await hover('water')
            await wait()
            await userEvent.click(get('water'))

            expect(isShown('water')).toBe(false)

            await hover('outside')
            await wait()
            await hover('water')
            await userEvent.click(get('water'))
            await wait()

            expect(isShown('water')).toBe(false)
          })

          it('should hide it at any key, and take Escape alone from the others', async () => {
            const onKeyDown = vi.fn()

            document.addEventListener('keydown', onKeyDown)
            await hover('water')
            await wait()
            await userEvent.keyboard('a')

            expect(isShown('water')).toBe(false)
            expect(onKeyDown).toHaveBeenCalledOnce()

            await hover('move')
            await wait()
            await userEvent.keyboard('{Escape}')

            expect(isShown('move')).toBe(false)
            expect(onKeyDown).toHaveBeenCalledOnce()

            await userEvent.keyboard('{Escape}')

            expect(onKeyDown).toHaveBeenCalledTimes(2)
            document.removeEventListener('keydown', onKeyDown)
          })

          it('should show none over what the control has opened', async () => {
            get('water').ariaExpanded = 'true'
            await hover('water')
            await wait()

            expect(isShown('water')).toBe(false)
          })

          it('should wait for its way out, and turn back from it', async () => {
            const tooltip = get('water-tooltip')

            tooltip.className = 'fading'
            await hover('water')
            await wait()
            await userEvent.keyboard('{Shift}')

            expect(tooltip).toHaveAttribute('data-hiding')
            expect(tooltip.matches(':popover-open')).toBe(true)

            await hover('outside')
            await hover('water')
            await wait()

            expect(isShown('water')).toBe(true)

            await userEvent.keyboard('{Shift}')
            await vi.waitFor(() => expect(tooltip.matches(':popover-open')).toBe(false))

            expect(tooltip).not.toHaveAttribute('data-hiding')
          })

          it('should place it under the control, in the middle of it', async () => {
            const tooltip = get('water-tooltip')

            tooltip.className = styles.root
            await hover('water')
            await wait()

            const box = get('water').getBoundingClientRect()
            const tooltipBox = tooltip.getBoundingClientRect()

            expect(tooltipBox.top).toBeCloseTo(box.bottom)
            expect(tooltipBox.left + tooltipBox.width / 2).toBeCloseTo(box.left + box.width / 2, 0)
          })

          it('should hide it and show no more once stopped', async () => {
            await hover('water')
            await wait()
            stops[0]()

            expect(isShown('water')).toBe(false)

            await hover('outside')
            await hover('water')
            await wait()

            expect(isShown('water')).toBe(false)
          })
        })
      })
    })
  })
})
