import { createRef } from 'react'
import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen
} from '@testing-library/react'
import {
  Form,
  FormControl,
  FormField,
  FormLabel
} from '../Form/index.ts'
import {
  type FilePickerProps,
  FilePicker
} from './FilePicker.tsx'

function Photo(props: Omit<FilePickerProps, 'children'>) {
  return (
    <FilePicker {...props}>
      <span>Choose a photo</span>
    </FilePicker>
  )
}

function getPhoto() {
  return screen.getByLabelText<HTMLInputElement>('Choose a photo')
}

describe('react', () => {
  describe('components', () => {
    describe('FilePicker', () => {
      it('should render its words, and the field of the files over them', () => {
        render(
          <Photo/>
        )

        const { left, width, height } = getPhoto().getBoundingClientRect()
        const words = screen.getByText('Choose a photo').getBoundingClientRect()

        expect(getPhoto()).toHaveAttribute('type', 'file')
        expect([left, width, height]).toEqual([words.left, words.width, words.height])
        expect(document.elementFromPoint(left + width / 2, words.top + height / 2)).toBe(getPhoto())
      })

      it('should lie over its words whatever the application writes for the fields of its blocks', () => {
        const style = document.createElement('style')

        style.textContent = '.card input { position: relative; opacity: 1; margin: 8px; border: 1px solid; padding: 8px; block-size: 20px; max-inline-size: 20px; min-block-size: 80px }'
        document.head.append(style)
        render(
          <div className='card'>
            <Photo/>
          </div>
        )

        const { left, top, width, height } = getPhoto().getBoundingClientRect()
        const whole = screen.getByText('Choose a photo').parentElement!.getBoundingClientRect()

        expect([left, top, width, height]).toEqual([whole.left, whole.top, whole.width, whole.height])
        expect(getComputedStyle(getPhoto()).opacity).toBe('0')

        style.remove()
      })

      it('should give the class to the whole, and the rest to the field', () => {
        const ref = createRef<HTMLInputElement>()

        render(
          <Photo
            ref={ref}
            className='photo'
            name='photo'
          />
        )

        expect(ref.current).toBe(getPhoto())
        expect(getPhoto()).toHaveAttribute('name', 'photo')
        expect(getPhoto()).not.toHaveClass('photo')
        expect(screen.getByText('Choose a photo').parentElement).toHaveClass('photo')
      })

      it('should hide its words too when it is hidden', () => {
        render(
          <Photo hidden/>
        )

        expect(screen.getByText('Choose a photo')).not.toBeVisible()
      })

      it('should move its words too when its style moves it', () => {
        render(
          <Photo
            style={{
              marginTop: 40
            }}
          />
        )

        const { left, top, width, height } = getPhoto().getBoundingClientRect()
        const root = screen.getByText('Choose a photo').parentElement!
        const whole = root.getBoundingClientRect()

        expect(getComputedStyle(root).marginTop).toBe('40px')
        expect([left, top, width, height]).toEqual([whole.left, whole.top, whole.width, whole.height])
      })

      it('should keep the words of the browser out of its tooltip', () => {
        const { rerender } = render(
          <Photo/>
        )

        expect(getPhoto()).toHaveAttribute('title', '')

        rerender(
          <Photo title='Up to 5 MB'/>
        )

        expect(getPhoto()).toHaveAttribute('title', 'Up to 5 MB')
      })

      it('should take a file', async () => {
        const onChange = vi.fn()

        render(
          <Photo onChange={onChange}/>
        )
        await userEvent.upload(getPhoto(), new File(['basil'], 'basil.png'))

        expect(getPhoto().files).toHaveLength(1)
        expect(onChange).toHaveBeenCalledOnce()
      })

      it('should show the ring of its focus round the whole', async () => {
        render(
          <Photo/>
        )

        const root = screen.getByText('Choose a photo').parentElement!

        expect(getComputedStyle(root).outlineStyle).toBe('none')

        await userEvent.keyboard('{Tab}')

        expect(getPhoto()).toHaveFocus()
        expect(getComputedStyle(root).outlineStyle).toBe('auto')
      })

      it('should be a control of a form, named by its words after the label', () => {
        render(
          <Form busy>
            <FormField
              id='photo'
              invalid
            >
              <FormLabel>Cover</FormLabel>
              <FormControl as={FilePicker}>
                Choose a photo
              </FormControl>
            </FormField>
          </Form>
        )

        const field = screen.getByLabelText('Cover')

        expect(field).toHaveAccessibleName('Cover Choose a photo')
        expect(field).toHaveAttribute('aria-disabled', 'true')
        expect(field).toHaveAttribute('aria-invalid', 'true')
      })
    })
  })
})
