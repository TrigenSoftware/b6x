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
  chooseFiles,
  dragFiles,
  dropFiles,
  startChoice
} from './fileInput.ts'

const LIMIT = 10
const basil = new File(['basil'], 'basil.png', {
  type: 'image/png'
})
const mint = new File(['mint'], 'MINT.JPG', {
  type: 'image/jpeg'
})
const forest = new File(['a whole forest'], 'forest.png', {
  type: 'image/png'
})
const notes = new File(['notes'], 'notes.txt', {
  type: 'text/plain'
})

function getInput() {
  return get<HTMLInputElement>('photo')
}

function getFiles() {
  return [...getInput().files!]
}

// As the browser does once a person has chosen
function choose(...files: File[]) {
  getInput().files = transferFiles(...files).files
  getInput().dispatchEvent(new Event('change', {
    bubbles: true
  }))
}

function press() {
  startChoice(getInput(), new MouseEvent('click'))
}

describe('common', () => {
  describe('components', () => {
    describe('FileInput', () => {
      describe('fileInput', () => {
        const onChange = vi.fn()
        const onRefuse = vi.fn()

        function appendInput(attributes = '', busy = false) {
          append(`<input id="photo" type="file" ${attributes}>`)
          getInput().addEventListener('change', (event) => {
            chooseFiles(getInput(), event, busy, LIMIT, onChange, onRefuse)
          })
        }

        beforeEach(() => {
          vi.clearAllMocks()
        })

        afterEach(() => {
          document.body.replaceChildren()
        })

        describe('startChoice', () => {
          it('should empty the input, so that the same file is a change again', () => {
            appendInput()
            choose(basil)
            press()

            expect(getFiles()).toEqual([])
          })

          it('should leave the list that the page keeps as it is', () => {
            appendInput()
            choose(basil)

            const list = getInput().files!

            press()

            expect([...list]).toEqual([basil])
          })

          it('should put back the files when the chooser is cancelled', () => {
            appendInput()
            choose(basil)
            press()
            getInput().dispatchEvent(new Event('cancel'))

            expect(getFiles()).toEqual([basil])
          })

          it('should put them back after a double press too', () => {
            appendInput()
            choose(basil)
            press()
            press()
            getInput().dispatchEvent(new Event('cancel'))

            expect(getFiles()).toEqual([basil])
          })

          it('should put back what the page has left of them since', () => {
            appendInput()
            choose(basil)
            press()
            choose(mint)
            getInput().value = ''
            press()
            getInput().dispatchEvent(new Event('cancel'))

            expect(getFiles()).toEqual([])
          })

          it('should do nothing when the press is prevented', () => {
            const event = new MouseEvent('click', {
              cancelable: true
            })

            appendInput()
            choose(basil)
            event.preventDefault()
            startChoice(getInput(), event)

            expect(getFiles()).toEqual([basil])
          })
        })

        describe('chooseFiles', () => {
          it('should tell of the files that are taken', () => {
            appendInput('multiple')
            choose(basil, mint)

            expect(getFiles()).toEqual([basil, mint])
            expect(onChange).toHaveBeenCalledOnce()
            expect(onRefuse).not.toHaveBeenCalled()
          })

          it('should refuse a file that weighs too much, and keep the one before', () => {
            const onFormChange = vi.fn()

            appendInput()
            choose(basil)
            press()
            document.body.addEventListener('change', onFormChange)
            choose(forest)
            document.body.removeEventListener('change', onFormChange)

            expect(getFiles()).toEqual([basil])
            expect(onChange).toHaveBeenCalledOnce()
            expect(onFormChange).not.toHaveBeenCalled()
            expect(onRefuse).toHaveBeenCalledExactlyOnceWith([forest], [])
          })

          it('should keep the one before when the chooser is opened by no press', () => {
            appendInput()
            choose(basil)
            choose(forest)

            expect(getFiles()).toEqual([basil])
          })

          it('should be left empty by a refusal of the first one', () => {
            appendInput()
            choose(forest)

            expect(getFiles()).toEqual([])
            expect(onRefuse).toHaveBeenCalledExactlyOnceWith([forest], [])
          })

          it('should take the others of several, and tell of them first and with the refused ones', () => {
            appendInput('multiple')
            onChange.mockImplementationOnce(() => {
              expect(getFiles()).toEqual([basil, mint])
              expect(onRefuse).not.toHaveBeenCalled()
            })
            choose(basil, forest, mint)

            expect(getFiles()).toEqual([basil, mint])
            expect(onChange).toHaveBeenCalledOnce()
            expect(onRefuse).toHaveBeenCalledExactlyOnceWith([forest], [basil, mint])
          })

          it('should not hold what is chosen to `accept`, as the chooser has', () => {
            appendInput('accept="image/*"')
            choose(notes)

            expect(getFiles()).toEqual([notes])
          })

          it('should take nothing while busy, and tell of nothing', () => {
            appendInput('', true)
            choose(basil)

            expect(getFiles()).toEqual([])

            choose(forest)

            expect(onChange).not.toHaveBeenCalled()
            expect(onRefuse).not.toHaveBeenCalled()
          })
        })

        describe('dragFiles', () => {
          it('should take files from the browser, and mark the input while they are over it', () => {
            const event = createDrag('dragover', transferFiles(basil))

            appendInput()
            dragFiles(getInput(), event, false)

            expect(event.defaultPrevented).toBe(true)
            expect(event.dataTransfer!.dropEffect).toBe('copy')
            expect(getInput()).toHaveAttribute('data-dragover')

            getInput().dispatchEvent(createDrag('dragleave', transferFiles(basil)))

            expect(getInput()).not.toHaveAttribute('data-dragover')
          })

          it('should keep them from the browser where it takes none', () => {
            const event = createDrag('dragover', transferFiles(basil))

            event.dataTransfer!.dropEffect = 'copy'
            appendInput()
            dragFiles(getInput(), event, true)

            expect(event.defaultPrevented).toBe(true)
            expect(event.dataTransfer!.dropEffect).toBe('none')
            expect(getInput()).not.toHaveAttribute('data-dragover')
          })

          it('should take none while disabled, by its fieldset too', () => {
            append('<fieldset disabled><input id="photo" type="file"></fieldset>')
            dragFiles(getInput(), createDrag('dragover', transferFiles(basil)), false)

            expect(getInput()).not.toHaveAttribute('data-dragover')
          })

          it('should pass over what is not a file', () => {
            const text = new DataTransfer()

            text.setData('text/plain', 'Basil')

            const event = createDrag('dragover', text)

            appendInput()
            dragFiles(getInput(), event, false)

            expect(event.defaultPrevented).toBe(false)
            expect(getInput()).not.toHaveAttribute('data-dragover')
          })

          it('should do nothing when the event is prevented', () => {
            const event = createDrag('dragover', transferFiles(basil))

            appendInput()
            event.preventDefault()
            dragFiles(getInput(), event, false)

            expect(getInput()).not.toHaveAttribute('data-dragover')
          })
        })

        describe('dropFiles', () => {
          function drop(...files: File[]) {
            const event = createDrag('drop', transferFiles(...files))

            dropFiles(getInput(), event)

            return event
          }

          it('should choose the files', () => {
            appendInput('multiple')

            expect(drop(basil, mint).defaultPrevented).toBe(true)
            expect(getFiles()).toEqual([basil, mint])
            expect(onChange).toHaveBeenCalledOnce()
          })

          it('should take the mark of files over the input off it', () => {
            appendInput()
            dragFiles(getInput(), createDrag('dragover', transferFiles(basil)), false)
            drop(basil)

            expect(getInput()).not.toHaveAttribute('data-dragover')
          })

          it('should take the first of several in an input of one', () => {
            appendInput()
            drop(basil, mint)

            expect(getFiles()).toEqual([basil])
            expect(onRefuse).not.toHaveBeenCalled()
          })

          it('should refuse what is not in `accept`, and keep what it holds', () => {
            appendInput('accept="image/*"')
            drop(basil)
            drop(notes)

            expect(getFiles()).toEqual([basil])
            expect(onRefuse).toHaveBeenCalledExactlyOnceWith([notes], [])
          })

          it('should tell what is in `accept` by a type and by the end of a name', () => {
            appendInput('multiple accept=".jpg, image/PNG"')
            drop(basil, notes, mint)

            expect(getFiles()).toEqual([basil, mint])
            expect(onRefuse).toHaveBeenCalledExactlyOnceWith([notes], [basil, mint])
          })

          it('should take any file by `*/*`', () => {
            appendInput('accept="*/*"')
            drop(notes)

            expect(getFiles()).toEqual([notes])
          })

          it('should keep what the page has emptied empty', () => {
            appendInput()
            choose(basil)
            getInput().value = ''
            drop(forest)

            expect(getFiles()).toEqual([])
          })

          it('should do nothing when the drop is prevented', () => {
            const event = createDrag('drop', transferFiles(basil))

            appendInput()
            event.preventDefault()
            dropFiles(getInput(), event)

            expect(getFiles()).toEqual([])
            expect(onChange).not.toHaveBeenCalled()
          })
        })
      })
    })
  })
})
