import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import {
  useRef,
  useState
} from 'react'
import { fn } from 'storybook/test'
import { getFileKey } from '../../index.ts'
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
} from './FilePicker.tsx'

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

function FilePickerRender({
  onChange,
  children,
  ...props
}: FilePickerProps) {
  const [photo, setPhoto] = useState<File>()

  return (
    <>
      <style>
        {ZONE}
      </style>
      <FilePicker
        {...props}
        onChange={(event) => {
          onChange?.(event)
          setPhoto(event.target.files![0])
        }}
      >
        {photo?.name ?? children}
      </FilePicker>
    </>
  )
}

const meta = {
  title: 'Components/FilePicker',
  component: FilePicker,
  parameters: {
    layout: 'centered',
    controls: {
      exclude: ['children']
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
    children: 'Choose a photo'
  },
  render: FilePickerRender
} satisfies Meta<typeof FilePicker>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** As an application draws it: all of it is pressed and takes a drop, and it is lit while files are over it */
export const Zone: Story = {
  args: {
    className: 'zone',
    children: 'Choose a photo, or drop it here'
  }
}

export const Disabled: Story = {
  args: {
    className: 'zone',
    disabled: true
  }
}

/** Waiting for work in flight: it keeps focus, is announced as unavailable, and takes neither a press nor a drop */
export const Busy: Story = {
  args: {
    className: 'zone',
    busy: true
  }
}

/** Its words follow the label in the name of the field. A photo that is refused leaves the one before */
export const InForm: Story = {
  render: function InFormRender({
    busy,
    onChange,
    onRefuse,
    ...props
  }) {
    const [refused, setRefused] = useState<File[]>()

    return (
      <Form
        busy={busy}
        onSubmit={event => event.preventDefault()}
        onReset={() => setRefused(undefined)}
      >
        <FormField id='cover'>
          <FormLabel>Cover</FormLabel>
          <FormControl
            className='zone'
            as={FilePickerRender}
            {...props}
            onChange={(event) => {
              onChange?.(event)
              setRefused(undefined)
            }}
            onRefuse={(files) => {
              onRefuse?.(files)
              setRefused(files)
            }}
          />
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

/** Each choice adds to the ones before it. Remove lets go of one photo, and gives focus to the field, which stays */
export const Several: Story = {
  render: function SeveralRender({ onChange, ...props }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [photos, setPhotos] = useState(PHOTOS)

    return (
      <>
        <style>
          {ZONE}
        </style>
        <ul>
          {photos.map(photo => (
            <li key={getFileKey(photo)}>
              {photo.name}
              {' '}
              <Button
                onClick={() => {
                  setPhotos(photos.filter(another => another !== photo))
                  inputRef.current?.focus()
                }}
                aria-label={`Remove ${photo.name}`}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <FilePicker
          ref={inputRef}
          className='zone'
          {...props}
          multiple
          onChange={(event) => {
            onChange?.(event)
            setPhotos([...photos, ...event.target.files!])
          }}
        >
          Add photos
        </FilePicker>
      </>
    )
  }
}
