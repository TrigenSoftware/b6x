import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  type Signalish,
  $get,
  signal
} from 'nanoviews/store'
import { fn } from 'storybook/test'
import {
  component$,
  fragment,
  li,
  style,
  ul,
  for_,
  if_
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import {
  Form,
  FormButton,
  FormControl,
  FormField,
  FormHint,
  FormLabel,
  FormMessage,
  FormRefusal
} from '../Form/index.ts'
import {
  type FilePickerProps,
  FilePicker
} from './FilePicker.ts'

const MAX_SIZE = 5_000_000
// The look is the application's, and so are the padding, which is pressed too, and what it does under files
const ZONE = `
  .zone {
    box-sizing: border-box;
    border: 2px dashed #888;
    border-radius: 12px;
    padding: 32px 16px;
    inline-size: min(320px, calc(100vw - 32px));
    text-align: center;
  }

  .zone:has([data-dragover]) {
    border-color: #06c;
    background: #e6f0ff;
  }

  .zone:has(:disabled) {
    opacity: 0.5;
  }
`
const PHOTOS = ['basil.jpg', 'mint.jpg'].map(name => new File([], name))

interface FilePickerRenderProps extends FilePickerProps {
  words: Signalish<string>
}

const FilePickerRender = component$(({
  words,
  onChange,
  ...props
}: FilePickerRenderProps) => {
  const $photo = signal<File>()

  return (
    fragment(
      style()(ZONE),
      FilePicker({
        ...props,
        onChange(event) {
          onChange?.(event)
          $photo(event.target.files![0])
        }
      })(
        () => $photo()?.name ?? $get(words)
      )
    )
  )
})
const meta: Meta<{
  class?: string
  accept: string
  maxSize: number
  busy: boolean
  disabled: boolean
  words: string
  onChange(event: Event): void
  onRefuse(refused: File[]): void
}> = {
  title: 'Components/FilePicker',
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['words']
    }
  },
  argTypes: {
    accept: {
      control: 'text'
    },
    maxSize: {
      control: 'number'
    },
    busy: {
      control: 'boolean'
    },
    disabled: {
      control: 'boolean'
    }
  },
  args: {
    accept: 'image/*',
    maxSize: MAX_SIZE,
    busy: false,
    disabled: false,
    onChange: fn(),
    onRefuse: fn(),
    words: 'Choose a photo'
  },
  render: FilePickerRender
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** As an application draws it: all of it is pressed and takes a drop, and it is lit while files are over it */
export const Zone: Story = {
  args: {
    class: 'zone',
    words: 'Choose a photo, or drop it here'
  }
}

export const Disabled: Story = {
  args: {
    class: 'zone',
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and takes neither a press nor a drop */
export const Busy: Story = {
  args: {
    class: 'zone',
    busy: true
  }
}

/** Its words follow the label in the name of the field. A photo that is refused leaves the one before */
export const InForm: Story = {
  render: ({
    busy,
    onChange,
    onRefuse,
    ...props
  }) => {
    const $refused = signal<File[]>()

    return (
      Form({
        busy,
        onSubmit: event => event.preventDefault(),
        onReset() {
          $refused(undefined)
        }
      })(
        FormField({
          id: 'cover'
        })(
          FormLabel()('Cover'),
          FormControl({
            as: FilePickerRender,
            ...props,
            class: 'zone',
            onChange(event) {
              onChange(event)
              $refused(undefined)
            },
            onRefuse(files) {
              onRefuse(files)
              $refused(files)
            }
          }),
          FormHint()('A photo of up to 5 MB'),
          FormMessage()(
            if_($refused)($files => (
              FormRefusal({
                of: $files
              })(
                'This one does not fit'
              )
            ))
          )
        ),
        FormButton({
          as: Button,
          type: 'submit'
        })(
          'Save'
        )
      )
    )
  }
}

/** Each choice adds to the ones before it. Remove lets go of one photo, and gives focus to the field, which stays */
export const Several: Story = {
  render: ({ words: _words, onChange, ...props }) => {
    const $input = signal<HTMLInputElement | null>(null)
    const $photos = signal(PHOTOS)

    return (
      fragment(
        style()(ZONE),
        ul()(
          for_($photos, photo => photo)((_$photo, _$index, photo) => (
            li()(
              photo.name,
              ' ',
              Button({
                onClick() {
                  $photos($photos().filter(another => another !== photo))
                  $input()?.focus()
                },
                'aria-label': `Remove ${photo.name}`
              })(
                'Remove'
              )
            )
          ))
        ),
        FilePicker({
          ref: $input,
          class: 'zone',
          ...props,
          multiple: true,
          onChange(event) {
            onChange(event)
            $photos([...$photos(), ...event.target.files!])
          }
        })(
          'Add photos'
        )
      )
    )
  }
}
