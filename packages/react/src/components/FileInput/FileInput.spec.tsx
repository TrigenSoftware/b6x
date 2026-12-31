import { createRef } from 'react'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  fireEvent,
  render,
  screen
} from '@testing-library/react'
import {
  createDrag,
  transferFiles
} from '@b6x/test/files'
import {
  type FileInputProps,
  FileInput
} from './FileInput.tsx'

const LIMIT = 10
const basil = new File(['basil'], 'basil.png', {
  type: 'image/png'
})
const forest = new File(['a whole forest'], 'forest.png', {
  type: 'image/png'
})
const notes = new File(['notes'], 'notes.txt', {
  type: 'text/plain'
})

function Photo(props: FileInputProps) {
  return (
    <FileInput
      aria-label='Photo'
      maxSize={LIMIT}
      {...props}
    />
  )
}

function getPhoto() {
  return screen.getByLabelText<HTMLInputElement>('Photo')
}

function getFiles() {
  return [...getPhoto().files!]
}

function drag(type: string, file: File) {
  fireEvent(getPhoto(), createDrag(type, transferFiles(file)))
}

describe('react', () => {
  describe('components', () => {
    describe('FileInput', () => {
      it('should render a field of files', () => {
        const ref = createRef<HTMLInputElement>()

        render(
          <Photo
            ref={ref}
            name='photo'
            accept='image/*'
            multiple
          />
        )

        expect(ref.current).toBe(getPhoto())
        expect(getPhoto()).toHaveAttribute('type', 'file')
        expect(getPhoto()).toHaveAttribute('name', 'photo')
        expect(getPhoto()).toHaveAttribute('accept', 'image/*')
        expect(getPhoto()).toHaveAttribute('multiple')
      })

      it('should take no value, as the browser lets nobody write one', () => {
        expectTypeOf<FileInputProps>().not.toHaveProperty('value')
        expectTypeOf<FileInputProps>().not.toHaveProperty('defaultValue')
      })

      it('should take neither `type` nor `readOnly`, which does not hold a file', () => {
        expectTypeOf<FileInputProps>().not.toHaveProperty('type')
        expectTypeOf<FileInputProps>().not.toHaveProperty('readOnly')
      })

      it('should take no `onInput`, which would hear of what is refused', () => {
        expectTypeOf<FileInputProps>().not.toHaveProperty('onInput')
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { cursor: help }'
        document.head.prepend(style)
        render(
          <Photo
            className='custom'
            busy
          />
        )

        expect(getComputedStyle(getPhoto()).cursor).toBe('help')

        style.remove()
      })

      it('should tell of a file that is chosen', async () => {
        const onChange = vi.fn<(names: string[]) => void>()

        render(
          <Photo onChange={event => onChange([...event.target.files!].map(file => file.name))}/>
        )
        await userEvent.upload(getPhoto(), basil)

        expect(onChange).toHaveBeenCalledExactlyOnceWith(['basil.png'])
      })

      it('should refuse a file over `maxSize`, and keep the one before', async () => {
        const onChange = vi.fn()
        const onRefuse = vi.fn<(refused: File[]) => void>()

        render(
          <Photo
            onChange={onChange}
            onRefuse={onRefuse}
          />
        )
        await userEvent.upload(getPhoto(), basil)
        await userEvent.upload(getPhoto(), forest)

        expect(getFiles().map(file => file.name)).toEqual(['basil.png'])
        expect(onChange).toHaveBeenCalledOnce()
        expect(onRefuse).toHaveBeenCalledOnce()
        expect(onRefuse.mock.calls[0][0].map(file => file.name)).toEqual(['forest.png'])
      })

      it('should choose a file that is dropped, unless it is not in `accept`', () => {
        const onChange = vi.fn()
        const onRefuse = vi.fn()

        render(
          <Photo
            accept='image/*'
            onChange={onChange}
            onRefuse={onRefuse}
          />
        )
        drag('drop', basil)

        expect(getFiles()).toEqual([basil])
        expect(onChange).toHaveBeenCalledOnce()

        drag('drop', notes)

        expect(getFiles()).toEqual([basil])
        expect(onChange).toHaveBeenCalledOnce()
        expect(onRefuse).toHaveBeenCalledExactlyOnceWith([notes], [])
      })

      it('should say that files are over it', () => {
        const onDragOver = vi.fn()

        render(
          <Photo onDragOver={onDragOver}/>
        )
        drag('dragover', basil)

        expect(getPhoto()).toHaveAttribute('data-dragover')
        expect(onDragOver).toHaveBeenCalledOnce()

        drag('dragleave', basil)

        expect(getPhoto()).not.toHaveAttribute('data-dragover')
      })

      it('should leave files over it to a handler that prevents that', () => {
        render(
          <Photo onDragOver={event => event.preventDefault()}/>
        )
        drag('dragover', basil)

        expect(getPhoto()).not.toHaveAttribute('data-dragover')
      })

      describe('pressed', () => {
        // The chooser itself stays closed
        function onDocumentClick(event: Event) {
          event.preventDefault()
        }

        beforeEach(() => {
          document.addEventListener('click', onDocumentClick)
        })

        afterEach(() => {
          document.removeEventListener('click', onDocumentClick)
        })

        it('should be emptied, so that the same file is a change again', () => {
          const onClick = vi.fn()

          render(
            <Photo onClick={onClick}/>
          )
          drag('drop', basil)
          fireEvent.click(getPhoto())

          expect(getFiles()).toEqual([])
          expect(onClick).toHaveBeenCalledOnce()

          fireEvent(getPhoto(), new Event('cancel'))

          expect(getFiles()).toEqual([basil])
        })

        it('should stay as it is when `onClick` prevents it', () => {
          render(
            <Photo onClick={event => event.preventDefault()}/>
          )
          drag('drop', basil)
          fireEvent.click(getPhoto())

          expect(getFiles()).toEqual([basil])
        })

        it('should refuse it while busy, and keep its Tab stop', async () => {
          const onClick = vi.fn()

          render(
            <Photo
              busy
              onClick={onClick}
            />
          )
          fireEvent.click(getPhoto())

          expect(onClick).not.toHaveBeenCalled()
          expect(getPhoto()).toHaveAttribute('aria-disabled', 'true')
          expect(getComputedStyle(getPhoto()).cursor).toBe('progress')

          await userEvent.keyboard('{Tab}')

          expect(getPhoto()).toHaveFocus()
        })
      })

      it('should take no file while busy, neither a late one nor a drop', async () => {
        const onChange = vi.fn()
        const onRefuse = vi.fn()

        render(
          <Photo
            busy
            onChange={onChange}
            onRefuse={onRefuse}
          />
        )
        await userEvent.upload(getPhoto(), basil)
        drag('dragover', basil)
        drag('drop', forest)

        expect(getFiles()).toEqual([])
        expect(getPhoto()).not.toHaveAttribute('data-dragover')
        expect(onChange).not.toHaveBeenCalled()
        expect(onRefuse).not.toHaveBeenCalled()
      })

      it('should never be busy when disabled', () => {
        render(
          <Photo
            busy
            disabled
          />
        )

        expect(getPhoto()).toBeDisabled()
        expect(getPhoto()).not.toHaveAttribute('aria-disabled')
        expect(getComputedStyle(getPhoto()).cursor).toBe('default')
      })
    })
  })
})
