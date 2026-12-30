import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import {
  fireEvent,
  render,
  screen
} from '@nanoviews/testing-library'
import { signal } from 'nanoviews/store'
import {
  type Child,
  p
} from 'nanoviews'
import {
  createDrag,
  transferFiles
} from '../../shared/files.mock.ts'
import {
  type FileInputProps,
  FileInput
} from '../FileInput/index.ts'
import { FilePicker } from '../FilePicker/index.ts'
import {
  type FileDropZoneProps,
  FileDropZone
} from './FileDropZone.ts'

const LIMIT = 10
const basil = new File(['basil'], 'basil.png', {
  type: 'image/png'
})
const forest = new File(['a whole forest'], 'forest.png', {
  type: 'image/png'
})

function Plant(props?: Omit<FileDropZoneProps, 'input'>, field?: FileInputProps, ...children: Child[]) {
  const $input = signal<HTMLInputElement | null>(null)

  return (
    FileDropZone({
      role: 'group',
      'aria-label': 'Photo',
      ...props,
      input: $input
    })(
      p()('Drop a photo here'),
      ...children,
      FileInput({
        ref: $input,
        hidden: true,
        'data-testid': 'field',
        maxSize: LIMIT,
        ...field
      })
    )
  )
}

function getZone() {
  return screen.getByRole('group', {
    name: 'Photo'
  })
}

function getFiles() {
  return [...screen.getByTestId<HTMLInputElement>('field').files!]
}

function drag(type: string, target = screen.getByText('Drop a photo here'), file = basil) {
  return fireEvent(target, createDrag(type, transferFiles(file)))
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('FileDropZone', () => {
      it('should give its props to the zone', () => {
        const $ref = signal<HTMLDivElement | null>(null)

        render(Plant({
          ref: $ref,
          class: 'photo'
        }))

        expect($ref()).toBe(getZone())
        expect(getZone()).toHaveClass('photo')
        expect(getZone()).toContainElement(screen.getByText('Drop a photo here'))
      })

      it('should give what is dropped anywhere in it to its field', () => {
        const onChange = vi.fn()
        const onDrop = vi.fn()

        render(Plant({
          onDrop
        }, {
          onChange
        }))
        drag('drop')

        expect(getFiles()).toEqual([basil])
        expect(onChange).toHaveBeenCalledOnce()
        expect(onDrop).toHaveBeenCalledOnce()
      })

      it('should hold it to the limits of the field', () => {
        const onRefuse = vi.fn()

        render(Plant({}, {
          onRefuse
        }))
        drag('drop', undefined, forest)

        expect(getFiles()).toEqual([])
        expect(onRefuse).toHaveBeenCalledExactlyOnceWith([forest], [])
      })

      it('should say that files are over it', () => {
        const onDragEnter = vi.fn()
        const onDragOver = vi.fn()

        render(Plant({
          onDragEnter,
          onDragOver
        }))

        // The browser takes the files where it is prevented
        expect(drag('dragenter')).toBe(false)
        expect(drag('dragover')).toBe(false)
        expect(getZone()).toHaveAttribute('data-dragover')
        expect(onDragEnter).toHaveBeenCalledOnce()
        expect(onDragOver).toHaveBeenCalledOnce()

        drag('dragleave')

        expect(getZone()).not.toHaveAttribute('data-dragover')
      })

      it('should take nothing while its field is busy', () => {
        const onChange = vi.fn()

        render(Plant({}, {
          busy: true,
          onChange
        }))
        drag('dragover')

        expect(getZone()).not.toHaveAttribute('data-dragover')

        drag('drop')

        expect(getFiles()).toEqual([])
        expect(onChange).not.toHaveBeenCalled()
      })

      it('should leave a drop that its own handler prevents', () => {
        render(Plant({
          onDrop: event => event.preventDefault()
        }))
        drag('drop')

        expect(getFiles()).toEqual([])
      })

      it('should leave another field in it what is dropped on that', () => {
        const onChange = vi.fn()
        const picker = FilePicker({
          onChange
        })(
          'Choose a cover'
        )

        render(Plant({}, {}, picker))

        const cover = screen.getByLabelText('Choose a cover')

        drag('dragenter', cover)
        drag('dragover', cover)

        expect(cover).toHaveAttribute('data-dragover')

        drag('drop', cover)

        expect(onChange).toHaveBeenCalledOnce()
        expect(getFiles()).toEqual([])
        expect(getZone()).not.toHaveAttribute('data-dragover')
      })
    })
  })
})
