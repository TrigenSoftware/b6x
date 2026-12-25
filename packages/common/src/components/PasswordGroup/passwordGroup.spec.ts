import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { get } from '../../page.mock.ts'
import {
  hideOnSubmit,
  keepCaret,
  leaveGroup
} from './passwordGroup.ts'

function nextFrame() {
  return new Promise(resolve => requestAnimationFrame(resolve))
}

function submit(id: string) {
  get(id).dispatchEvent(new Event('submit', {
    cancelable: true
  }))
}

describe('common', () => {
  describe('components', () => {
    describe('PasswordGroup', () => {
      describe('passwordGroup', () => {
        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('keepCaret', () => {
          it('should put back the caret that the browser sends to the start', async () => {
            document.body.innerHTML = '<span id="group"><input id="input" value="secret"></span>'

            const input = get<HTMLInputElement>('input')

            input.setSelectionRange(2, 4)
            keepCaret(get('group'))
            input.setSelectionRange(0, 0)
            await nextFrame()

            expect([input.selectionStart, input.selectionEnd]).toEqual([2, 4])
          })

          it('should leave what is selected since', async () => {
            document.body.innerHTML = '<span id="group"><input id="input" value="secret"></span>'

            const input = get<HTMLInputElement>('input')

            input.setSelectionRange(2, 4)
            keepCaret(get('group'))
            input.select()
            await nextFrame()

            expect([input.selectionStart, input.selectionEnd]).toEqual([0, 6])
          })
        })

        describe('leaveGroup', () => {
          const onLeave = vi.fn((event: FocusEvent) => event.target)
          const onInputLeave = vi.fn((event: FocusEvent) => event.relatedTarget)
          const onFormLeave = vi.fn((event: FocusEvent) => event.target)

          beforeEach(() => {
            vi.clearAllMocks()
            document.body.innerHTML = `
              <div id="form">
                <span id="group"><input id="input"><button id="toggle">Show</button></span>
                <button id="next">Next</button>
              </div>
            `
            get('group').addEventListener('focusout', (event) => {
              if (leaveGroup(event)) {
                onLeave(event)
              }
            })
            get('input').addEventListener('focusout', onInputLeave)
            get('form').addEventListener('focusout', onFormLeave)
          })

          it('should tell that focus has left the group by the input', () => {
            get('input').focus()
            get('next').focus()

            expect(onLeave).toHaveBeenCalledOnce()
            expect(onInputLeave).toHaveBeenCalledOnce()
          })

          it('should not take focus that goes from part to part for that', () => {
            get('input').focus()
            get('toggle').focus()
            get('input').focus()

            expect(onLeave).not.toHaveBeenCalled()
          })

          it('should have the input tell of focus that leaves by another part, once', () => {
            get('toggle').focus()
            get('next').focus()

            expect(onLeave).toHaveBeenCalledOnce()
            expect(onLeave).toHaveReturnedWith(get('input'))
            expect(onInputLeave).toHaveBeenCalledOnce()
            expect(onInputLeave).toHaveReturnedWith(get('next'))
            expect(onFormLeave).toHaveBeenCalledOnce()
            expect(onFormLeave).toHaveReturnedWith(get('input'))
          })
        })

        describe('hideOnSubmit', () => {
          it('should hide the password before the form hears of the submit', () => {
            let type: string | undefined

            document.body.innerHTML = '<form id="form"><span id="group"><input id="input" type="text"></span></form>'
            get('form').addEventListener('submit', () => {
              type = get<HTMLInputElement>('input').type
            }, true)

            const stop = hideOnSubmit(get('group'), () => {})

            submit('form')

            expect(type).toBe('password')

            stop()
          })

          it('should keep the caret in it', async () => {
            document.body.innerHTML = '<form id="form"><span id="group"><input id="input" value="secret"></span></form>'

            const input = get<HTMLInputElement>('input')
            const stop = hideOnSubmit(get('group'), () => {})

            input.setSelectionRange(2, 4)
            submit('form')
            input.setSelectionRange(0, 0)
            await nextFrame()

            expect([input.selectionStart, input.selectionEnd]).toEqual([2, 4])

            stop()
          })

          it('should hide on a submit of the form it is in', () => {
            const onHide = vi.fn()

            document.body.innerHTML = '<form id="form"><span id="group"><input></span></form><form id="other"></form>'

            const stop = hideOnSubmit(get('group'), onHide)

            submit('other')

            expect(onHide).not.toHaveBeenCalled()

            submit('form')

            expect(onHide).toHaveBeenCalledOnce()

            stop()
          })

          it('should hide on a submit of the form its input names', () => {
            const onHide = vi.fn()

            document.body.innerHTML = '<form id="form"><span id="group"><input form="other"></span></form><form id="other"></form>'

            const stop = hideOnSubmit(get('group'), onHide)

            submit('form')

            expect(onHide).not.toHaveBeenCalled()

            submit('other')

            expect(onHide).toHaveBeenCalledOnce()

            stop()
          })

          it('should hide on a submit that goes no further than the form', () => {
            const onHide = vi.fn()

            document.body.innerHTML = '<form id="form"><span id="group"><input></span></form>'
            get('form').addEventListener('submit', event => event.stopPropagation(), true)

            const stop = hideOnSubmit(get('group'), onHide)

            submit('form')

            expect(onHide).toHaveBeenCalledOnce()

            stop()
          })

          it('should not hide once it is stopped', () => {
            const onHide = vi.fn()

            document.body.innerHTML = '<form id="form"><span id="group"><input></span></form>'
            hideOnSubmit(get('group'), onHide)()
            submit('form')

            expect(onHide).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
