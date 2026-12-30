import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  signal,
  when
} from 'nanoviews/store'
import { fn } from 'storybook/test'
import {
  fragment,
  img,
  style,
  if_
} from 'nanoviews'
import { drawPhoto } from '../../shared/photo.mock.ts'
import { Button } from '../Button/index.ts'
import { FileInput } from '../FileInput/index.ts'
import { FilePicker } from '../FilePicker/index.ts'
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
import { FileDropZone } from './FileDropZone.ts'

const MAX_SIZE = 5_000_000
const PHOTO = drawPhoto(1200, 900, 190)
// The look is the application's, and so is what the zone does under files
const ZONE = `
  .zone {
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    border: 2px dashed #888;
    border-radius: 12px;
    padding: 16px;
    inline-size: min(320px, calc(100vw - 32px));
  }

  .zone[data-dragover] {
    border-color: #06c;
    background: #e6f0ff;
  }

  .zone > img {
    border-radius: 4px;
    inline-size: 100%;
    block-size: auto;
  }

  .choose {
    border: 1px solid;
    border-radius: 6px;
    padding: 4px 12px;
  }
`
const meta: Meta<{
  accept: string
  maxSize: number
  busy: boolean
  disabled: boolean
  onChange(event: Event): void
  onRefuse(refused: File[], taken: File[]): void
}> = {
  title: 'Components/FileDropZone',
  parameters: {
    layout: 'centered'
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
    onRefuse: fn()
  },
  decorators: [
    story => (
      fragment(
        style()(ZONE),
        story()
      )
    )
  ],
  render: ({
    busy,
    onChange,
    ...props
  }) => {
    const $input = signal<HTMLInputElement | null>(null)
    const $src = signal<string | undefined>(PHOTO)

    return (
      FileDropZone({
        class: 'zone',
        role: 'group',
        input: $input,
        'aria-label': 'Photo'
      })(
        if_($src)(
          () => img({
            src: $src,
            alt: 'Basil on the windowsill',
            // Or the browser would drag it by itself, and a drop of it here would choose it anew
            draggable: 'false'
          })
        ),
        FilePicker({
          ref: $input,
          class: 'choose',
          ...props,
          busy,
          onChange(event) {
            onChange(event)
            $src(URL.createObjectURL(event.target.files![0]))
          }
        })(
          when($src, 'Choose another photo', 'Choose a photo')
        ),
        if_($src)(() => (
          Button({
            busy,
            onClick() {
              $src(undefined)
              $input()?.focus()
            }
          })(
            'Remove'
          )
        ))
      )
    )
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** A photo goes anywhere in the frame, and its buttons are pressed as anywhere. Remove gives focus to the field, which stays */
export const Default: Story = {}

/** Waiting for work in flight: files over it leave it as it is, and the cursor says that none are taken */
export const Busy: Story = {
  args: {
    busy: true
  }
}

/** A button, or an item of a menu, opens a field that is hidden, and the zone gives it what is dropped */
export const WithHiddenField: Story = {
  render: ({
    busy,
    disabled,
    onChange,
    ...props
  }) => {
    const $input = signal<HTMLInputElement | null>(null)
    const $photos = signal<File[]>([])

    return (
      FileDropZone({
        class: 'zone',
        role: 'group',
        input: $input,
        'aria-label': 'Photos'
      })(
        Button({
          busy,
          disabled,
          onClick() {
            $input()?.click()
          }
        })(
          'Add photos'
        ),
        () => $photos().map(photo => photo.name).join(', '),
        FileInput({
          ref: $input,
          hidden: true,
          multiple: true,
          ...props,
          busy,
          disabled,
          onChange(event) {
            onChange(event)
            $photos([...$photos(), ...event.target.files!])
          }
        })
      )
    )
  }
}

/** The field is that of the form, with its label, its hint and its message, and the frame round it takes a drop for it */
export const InForm: Story = {
  render: ({
    busy,
    onChange,
    onRefuse,
    ...props
  }) => {
    const $input = signal<HTMLInputElement | null>(null)
    const $photo = signal<File>()
    const $refused = signal<File[]>()

    return (
      Form({
        busy,
        onSubmit: event => event.preventDefault()
      })(
        FormField()(
          FormLabel()('Cover'),
          FileDropZone({
            class: 'zone',
            input: $input
          })(
            FormControl({
              ref: $input,
              class: 'choose',
              as: FilePicker,
              ...props,
              onChange(event) {
                onChange(event)
                $photo(event.target.files![0])
                $refused(undefined)
              },
              onRefuse(files, taken) {
                onRefuse(files, taken)
                $refused(files)
              }
            })(
              'Choose a photo'
            ),
            () => $photo()?.name ?? 'or drop it here'
          ),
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
