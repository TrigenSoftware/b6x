import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  createDrag,
  transferFiles
} from '../../files.mock.ts'
import {
  append,
  get
} from '../../page.mock.ts'
import {
  dragFiles,
  dropFiles
} from '../FileInput/index.ts'
import {
  dragToInput,
  dropToInput
} from './fileDropZone.ts'

const basil = new File(['basil'], 'basil.png', {
  type: 'image/png'
})

function getZone() {
  return get('zone')
}

function getInput() {
  return get<HTMLInputElement>('photo')
}

function getFiles() {
  return [...getInput().files!]
}

function transferText() {
  const dataTransfer = new DataTransfer()

  dataTransfer.setData('text/plain', 'Basil')

  return dataTransfer
}

function drag(type: string, id: string, dataTransfer = transferFiles(basil)) {
  const event = createDrag(type, dataTransfer)

  get(id).dispatchEvent(event)

  return event
}

// As the browser does: the next element is told first
function dragFrom(last: string, next: string) {
  drag('dragenter', next)
  drag('dragleave', last)
}

describe('common', () => {
  describe('components', () => {
    describe('FileDropZone', () => {
      describe('fileDropZone', () => {
        const onChange = vi.fn()

        function appendZone(attributes = '', getTaker: () => HTMLInputElement | null = getInput) {
          append(`
            <div id="zone">
              <p id="words">Drop a photo here</p>
              <button id="choose">Choose a photo</button>
              <input id="photo" type="file" hidden ${attributes}>
            </div>
            <p id="page">A page</p>
          `)
          getInput().addEventListener('change', onChange)

          for (const type of ['dragenter', 'dragover'] as const) {
            getZone().addEventListener(type, event => dragToInput(getTaker(), event))
          }

          getZone().addEventListener('drop', event => dropToInput(getTaker(), event))
        }

        beforeEach(() => {
          vi.clearAllMocks()
        })

        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('dragToInput', () => {
          it('should take files from the browser, and mark the zone while they are over it', () => {
            appendZone()

            expect(drag('dragenter', 'words').defaultPrevented).toBe(true)
            expect(drag('dragover', 'words').defaultPrevented).toBe(true)
            expect(getZone()).toHaveAttribute('data-dragover')
            expect(getInput()).not.toHaveAttribute('data-dragover')

            dragFrom('words', 'page')

            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should keep the mark as they go from one element of the zone to another', () => {
            appendZone()
            drag('dragenter', 'zone')
            dragFrom('zone', 'words')
            dragFrom('words', 'choose')
            dragFrom('choose', 'zone')

            expect(getZone()).toHaveAttribute('data-dragover')

            dragFrom('zone', 'page')

            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should take none while the input is disabled', () => {
            const dataTransfer = transferFiles(basil)

            dataTransfer.dropEffect = 'copy'
            appendZone('disabled')

            expect(drag('dragenter', 'words', dataTransfer).defaultPrevented).toBe(true)
            expect(dataTransfer.dropEffect).toBe('none')
            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should take none while the input is busy', () => {
            appendZone('aria-disabled="true"')
            drag('dragenter', 'words')

            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should pass over what is not a file', () => {
            appendZone()

            expect(drag('dragenter', 'words', transferText()).defaultPrevented).toBe(false)
            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should do nothing without an input', () => {
            appendZone('', () => null)

            expect(drag('dragenter', 'words').defaultPrevented).toBe(false)
            expect(getZone()).not.toHaveAttribute('data-dragover')
          })
        })

        describe('dropToInput', () => {
          it('should give the files to the input, and take the mark off the zone', () => {
            appendZone()
            drag('dragenter', 'words')

            expect(drag('drop', 'words').defaultPrevented).toBe(true)
            expect(getFiles()).toEqual([basil])
            expect(onChange).toHaveBeenCalledOnce()
            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should leave a text to the browser', () => {
            appendZone()

            expect(drag('drop', 'words', transferText()).defaultPrevented).toBe(false)
            expect(onChange).not.toHaveBeenCalled()
          })

          it('should leave the files to a field of the zone that they are dropped on', () => {
            const onAnotherChange = vi.fn()

            appendZone()
            getZone().insertAdjacentHTML('beforeend', '<input id="another" type="file">')

            const another = get<HTMLInputElement>('another')

            another.addEventListener('dragover', event => dragFiles(another, event, false))
            another.addEventListener('drop', event => dropFiles(another, event))
            another.addEventListener('change', onAnotherChange)
            drag('dragenter', 'another')
            drag('dragover', 'another')

            expect(another).toHaveAttribute('data-dragover')
            expect(getZone()).toHaveAttribute('data-dragover')

            drag('drop', 'another')

            expect(onAnotherChange).toHaveBeenCalledOnce()
            expect(onChange).not.toHaveBeenCalled()
            expect(getZone()).not.toHaveAttribute('data-dragover')
          })

          it('should do nothing without an input', () => {
            appendZone('', () => null)

            expect(drag('drop', 'words').defaultPrevented).toBe(false)
            expect(onChange).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
