import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  useRef,
  useState
} from 'react'
import { fn } from 'storybook/test'
import { useFileUrl } from '../../hooks/index.ts'
import { drawPhoto } from '../../shared/photo.mock.ts'
import { Button } from '../Button/index.ts'
import {
  type FileInputProps,
  FileInput
} from '../FileInput/index.ts'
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
import { FileDropZone } from './FileDropZone.tsx'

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
const meta = {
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
    Story => (
      <>
        <style>
          {ZONE}
        </style>
        <Story/>
      </>
    )
  ],
  render: function Render({
    busy,
    onChange,
    ...props
  }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [photo, setPhoto] = useState<File | string | undefined>(PHOTO)
    const src = useFileUrl(photo)

    return (
      <FileDropZone
        className='zone'
        role='group'
        input={inputRef}
        aria-label='Photo'
      >
        {src && (
          <img
            src={src}
            alt='Basil on the windowsill'
            // Or the browser would drag it by itself, and a drop of it here would choose it anew
            draggable={false}
          />
        )}
        <FilePicker
          ref={inputRef}
          className='choose'
          {...props}
          busy={busy}
          onChange={(event) => {
            onChange?.(event)
            setPhoto(event.target.files![0])
          }}
        >
          {src ? 'Choose another photo' : 'Choose a photo'}
        </FilePicker>
        {src && (
          <Button
            busy={busy}
            onClick={() => {
              setPhoto(undefined)
              inputRef.current?.focus()
            }}
          >
            Remove
          </Button>
        )}
      </FileDropZone>
    )
  }
} satisfies Meta<FileInputProps>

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
  render: function Render({
    busy,
    disabled,
    onChange,
    ...props
  }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [photos, setPhotos] = useState<File[]>([])

    return (
      <FileDropZone
        className='zone'
        role='group'
        input={inputRef}
        aria-label='Photos'
      >
        <Button
          busy={busy}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          Add photos
        </Button>
        {photos.map(photo => photo.name).join(', ')}
        <FileInput
          ref={inputRef}
          hidden
          multiple
          {...props}
          busy={busy}
          disabled={disabled}
          onChange={(event) => {
            onChange?.(event)
            setPhotos([...photos, ...event.target.files!])
          }}
        />
      </FileDropZone>
    )
  }
}

/** The field is that of the form, with its label, its hint and its message, and the frame round it takes a drop for it */
export const InForm: Story = {
  render: function Render({
    busy,
    onChange,
    onRefuse,
    ...props
  }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [photo, setPhoto] = useState<File>()
    const [refused, setRefused] = useState<File[]>()

    return (
      <Form
        busy={busy}
        onSubmit={event => event.preventDefault()}
      >
        <FormField>
          <FormLabel>Cover</FormLabel>
          <FileDropZone
            className='zone'
            input={inputRef}
          >
            <FormControl
              ref={inputRef}
              className='choose'
              as={FilePicker}
              {...props}
              onChange={(event) => {
                onChange?.(event)
                setPhoto(event.target.files![0])
                setRefused(undefined)
              }}
              onRefuse={(files, taken) => {
                onRefuse?.(files, taken)
                setRefused(files)
              }}
            >
              Choose a photo
            </FormControl>
            {photo?.name ?? 'or drop it here'}
          </FileDropZone>
          <FormHint>A photo of up to 5 MB</FormHint>
          <FormMessage>
            {refused && <FormRefusal of={refused}>This one does not fit</FormRefusal>}
          </FormMessage>
        </FormField>
        <FormButton
          as={Button}
          type='submit'
        >
          Save
        </FormButton>
      </Form>
    )
  }
}
