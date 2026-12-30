import {
  afterEach,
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
import {
  getTabId,
  getTabPanelId,
  pressTabKey
} from './tabs.ts'

function appendTabs(attributes = '') {
  append(`
    <div id="tabs" role="tablist" tabindex="-1" ${attributes}>
      <button id="notes" role="tab">Notes</button>
      <button id="care" role="tab" disabled>Care</button>
      <button id="photos" role="tab">Photos</button>
      <button id="history" role="tab">History</button>
    </div>
  `)

  const onClick = vi.fn((event: Event) => (event.target as Element).id)

  get('tabs').addEventListener('keydown', pressTabKey)
  get('tabs').addEventListener('click', onClick)

  return onClick
}

describe('common', () => {
  describe('components', () => {
    describe('Tabs', () => {
      describe('tabs', () => {
        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('getTabId', () => {
          it('should derive the id of a tab from that of the tabs', () => {
            expect(getTabId('basil', 'notes')).toBe('basil-notes')
          })

          it('should make one id of a value of a few words', () => {
            expect(getTabId('basil', 'my photos')).toBe('basil-my%20photos')
          })
        })

        describe('getTabPanelId', () => {
          it('should derive the id of a panel from that of its tab', () => {
            expect(getTabPanelId('basil', 'my photos')).toBe('basil-my%20photos-panel')
          })
        })

        describe('pressTabKey', () => {
          it('should go from tab to tab and round, and press the one it comes to', async () => {
            const onClick = appendTabs()

            get('photos').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('history')).toHaveFocus()
            expect(onClick).toHaveLastReturnedWith('history')

            await userEvent.keyboard('{ArrowRight}')

            expect(get('notes')).toHaveFocus()
            expect(onClick).toHaveLastReturnedWith('notes')

            await userEvent.keyboard('{ArrowLeft}')

            expect(get('history')).toHaveFocus()
            expect(onClick).toHaveBeenCalledTimes(3)
          })

          it('should pass over a disabled tab', async () => {
            appendTabs()

            get('notes').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('photos')).toHaveFocus()

            await userEvent.keyboard('{ArrowLeft}')

            expect(get('notes')).toHaveFocus()
          })

          it('should pass over a hidden tab, and not press it', async () => {
            const onClick = appendTabs()

            get('history').hidden = true
            get('photos').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('notes')).toHaveFocus()
            expect(onClick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
              target: get('notes')
            }))
          })

          it('should go to the first tab and the last', async () => {
            appendTabs()

            get('photos').focus()
            await userEvent.keyboard('{End}')

            expect(get('history')).toHaveFocus()

            await userEvent.keyboard('{Home}')

            expect(get('notes')).toHaveFocus()
          })

          it('should go up and down in a column, and only there', async () => {
            const onClick = appendTabs('aria-orientation="vertical"')

            get('photos').focus()
            await userEvent.keyboard('{ArrowRight}{ArrowLeft}')

            expect(onClick).not.toHaveBeenCalled()

            await userEvent.keyboard('{ArrowDown}')

            expect(get('history')).toHaveFocus()

            await userEvent.keyboard('{ArrowUp}')

            expect(get('photos')).toHaveFocus()
          })

          it('should leave the arrows up and down to the page in a row', async () => {
            const onClick = appendTabs()
            const onKeyDown = vi.fn((event: Event) => event.defaultPrevented)

            get('tabs').addEventListener('keydown', onKeyDown)
            get('photos').focus()
            await userEvent.keyboard('{ArrowDown}')

            expect(onClick).not.toHaveBeenCalled()
            expect(onKeyDown).toHaveLastReturnedWith(false)

            await userEvent.keyboard('{ArrowLeft}')

            expect(onKeyDown).toHaveLastReturnedWith(true)
          })

          it('should go the way the arrow shows in a row from right to left', async () => {
            appendTabs('dir="rtl"')

            get('photos').focus()
            await userEvent.keyboard('{ArrowLeft}')

            expect(get('history')).toHaveFocus()

            await userEvent.keyboard('{ArrowRight}')

            expect(get('photos')).toHaveFocus()
          })

          it('should leave the arrows to the list when it has focus itself', async () => {
            const onClick = appendTabs()

            get('tabs').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('tabs')).toHaveFocus()
            expect(onClick).not.toHaveBeenCalled()
          })

          it('should leave an arrow with a modifier to the browser', () => {
            const onClick = appendTabs()

            get('photos').focus()

            for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
              const event = new KeyboardEvent('keydown', {
                key: 'ArrowLeft',
                bubbles: true,
                cancelable: true,
                [modifier]: true
              })

              get('photos').dispatchEvent(event)

              expect(event.defaultPrevented).toBe(false)
            }

            expect(onClick).not.toHaveBeenCalled()
          })

          it('should stay where it is by a key that is prevented', async () => {
            const onClick = appendTabs()

            get('photos').addEventListener('keydown', event => event.preventDefault())
            get('photos').focus()
            await userEvent.keyboard('{ArrowRight}')

            expect(get('photos')).toHaveFocus()
            expect(onClick).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
