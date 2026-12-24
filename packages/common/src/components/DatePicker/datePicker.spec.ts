import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import { get } from '../../page.mock.ts'
import {
  openCalendar,
  pressDateKey
} from './datePicker.ts'

const DAY = '2026-10-31'

function getField() {
  return get<HTMLInputElement>('day')
}

function isOpen() {
  return getField().matches(':open')
}

// With the calendar open the keys go to it in Chrome, and to the field in the others
function dispatchKey(key: string) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true
  })

  getField().dispatchEvent(event)

  return event
}

function render(html: string) {
  document.body.innerHTML = html
  getField().addEventListener('click', () => openCalendar(getField()))
  getField().addEventListener('keydown', event => pressDateKey(getField(), event))
}

describe('common', () => {
  describe('components', () => {
    describe('DatePicker', () => {
      describe('datePicker', () => {
        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('openCalendar', () => {
          it('should open the calendar at a press', async () => {
            render(`<input id="day" type="date" value="${DAY}">`)
            await userEvent.click(getField())

            expect(isOpen()).toBe(true)
          })

          it('should leave alone a calendar that the browser has opened itself', () => {
            render(`<input id="day" type="date" value="${DAY}">`)
            vi.spyOn(getField(), 'showPicker').mockImplementation(() => {
              throw new DOMException('One for a press', 'NotAllowedError')
            })

            expect(() => openCalendar(getField())).not.toThrow()
          })
        })

        describe('pressDateKey', () => {
          beforeEach(() => {
            render(`<form id="form"><input id="day" type="date" value="${DAY}" max="2026-11-10"><button>Send</button></form>`)
            getField().focus()
          })

          it('should open the calendar by Enter, and submit nothing', async () => {
            const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault())

            get('form').addEventListener('submit', onSubmit)
            await userEvent.keyboard('{Enter}')

            expect(isOpen()).toBe(true)
            expect(onSubmit).not.toHaveBeenCalled()
          })

          it('should open it by the arrow down with Alt', async () => {
            await userEvent.keyboard('{Alt>}{ArrowDown}')

            expect(isOpen()).toBe(true)
            expect(getField()).toHaveValue(DAY)
          })

          it('should leave Space to the browser', () => {
            expect(dispatchKey(' ').defaultPrevented).toBe(false)
          })

          it('should move the day by one or by a week', async () => {
            await userEvent.keyboard('{ArrowRight}')

            expect(getField()).toHaveValue('2026-11-01')

            await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')

            expect(getField()).toHaveValue('2026-10-30')

            await userEvent.keyboard('{ArrowUp}')

            expect(getField()).toHaveValue('2026-10-23')

            await userEvent.keyboard('{ArrowDown}')

            expect(getField()).toHaveValue('2026-10-30')
          })

          it('should move it as the weeks go from right to left', async () => {
            get('form').dir = 'rtl'
            await userEvent.keyboard('{ArrowLeft}')

            expect(getField()).toHaveValue('2026-11-01')

            await userEvent.keyboard('{ArrowUp}')

            expect(getField()).toHaveValue('2026-10-25')
          })

          it('should tell of it as an edit of the browser does', async () => {
            const said: string[] = []

            for (const type of ['input', 'change']) {
              get('form').addEventListener(type, () => said.push(type))
            }

            await userEvent.keyboard('{ArrowRight}')

            expect(said).toEqual(['input', 'change'])
          })

          it('should not move it past the last day', async () => {
            await userEvent.keyboard('{ArrowDown}{ArrowDown}')

            expect(getField()).toHaveValue('2026-11-10')
          })

          it('should open the calendar by an arrow when there is no day yet', async () => {
            getField().value = ''
            await userEvent.keyboard('{ArrowRight}')

            expect(isOpen()).toBe(true)
            expect(getField()).toHaveValue('')
          })

          it('should leave an arrow to a shortcut, and step no part out of sight', async () => {
            // No arrow down with it: a step back would hide the one up
            await userEvent.keyboard('{Control>}{ArrowUp}{ArrowLeft}')

            expect(getField()).toHaveValue(DAY)
            expect(dispatchKey('ArrowRight').defaultPrevented).toBe(true)
          })

          it('should close the calendar alone at Escape', async () => {
            await userEvent.click(getField())

            expect(dispatchKey('Escape').defaultPrevented).toBe(true)
            expect(isOpen()).toBe(false)
            expect(getField()).toHaveFocus()
            expect(dispatchKey('Escape').defaultPrevented).toBe(false)
          })

          it('should close it as an arrow moves the day', async () => {
            await userEvent.click(getField())
            dispatchKey('ArrowRight')

            expect(isOpen()).toBe(false)
            expect(getField()).toHaveValue('2026-11-01')
            expect(getField()).toHaveFocus()
          })

          describe('in a browser that cannot say what is open', () => {
            beforeEach(() => {
              vi.spyOn(CSS, 'supports').mockReturnValue(false)
            })

            afterEach(() => {
              vi.restoreAllMocks()
            })

            it('should close the calendar alone at Escape', () => {
              openCalendar(getField())

              expect(dispatchKey('Escape').defaultPrevented).toBe(true)
              expect(dispatchKey('Escape').defaultPrevented).toBe(false)
            })

            it('should leave Escape alone once a day is chosen', () => {
              openCalendar(getField())
              getField().dispatchEvent(new Event('input'))

              expect(dispatchKey('Escape').defaultPrevented).toBe(false)
            })
          })
        })
      })
    })
  })
})
