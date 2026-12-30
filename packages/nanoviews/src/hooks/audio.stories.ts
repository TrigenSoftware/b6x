import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  signal,
  when
} from 'nanoviews/store'
import {
  audio,
  div,
  p,
  span,
  style,
  if_
} from 'nanoviews'
import {
  fn,
  spyOn
} from 'storybook/test'
import { Button } from '../components/Button/index.ts'
import { Status } from '../components/Status/index.ts'
import { VisuallyHidden } from '../components/VisuallyHidden/index.ts'
import { createFakeRecorder } from '../shared/microphone.mock.ts'
import { createRecording } from '../shared/recording.mock.ts'
import {
  type MediaRecorderLike,
  useAudioRecorder
} from './index.ts'

// The look is the application's
const STYLES = `
  .recorder {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 12px;
    align-items: center;
    /* It fits a phone */
    inline-size: min(320px, calc(100vw - 32px));
    font-variant-numeric: tabular-nums;
  }

  .recorder > :is(p, audio) {
    grid-column: 1 / -1;
    inline-size: 100%;
    margin: 0;
  }
`

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

const meta: Meta<{
  maxDuration: number
  busy: boolean
  createMediaRecorder?(): Promise<MediaRecorderLike>
  onRecord(recording: Blob): void
}> = {
  title: 'Hooks/useAudioRecorder',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    maxDuration: {
      control: {
        type: 'range',
        min: 1,
        max: 300,
        step: 1
      }
    },
    busy: {
      control: 'boolean'
    }
  },
  args: {
    maxDuration: 60,
    busy: false,
    onRecord: fn()
  },
  render: ({
    maxDuration,
    busy,
    createMediaRecorder,
    onRecord
  }) => {
    const $src = signal<string | undefined>()
    const {
      $recording,
      $waiting,
      $time,
      $error,
      toggle
    } = useAudioRecorder({
      maxDuration,
      createMediaRecorder,
      onRecord(blob) {
        onRecord(blob)
        $src(URL.createObjectURL(blob))
      }
    })

    return (
      div({
        class: 'recorder'
      })(
        style()(STYLES),
        Button({
          // What it records already it can always stop
          busy: () => $waiting() || (busy() && !$recording()),
          onClick: toggle
        })(
          when($recording, 'Stop', 'Record')
        ),
        span()(
          () => ($recording()
            ? `${formatTime($time())} of ${formatTime(maxDuration())}`
            : `Up to ${formatTime(maxDuration())}`)
        ),
        VisuallyHidden({
          as: Status
        })(
          () => {
            if ($recording()) {
              return 'Recording'
            }

            return $src() && `Note recorded, ${formatTime($time())}`
          }
        ),
        if_($error)(
          () => (
            p({
              role: 'alert'
            })(
              () => ($error()?.name === 'NotAllowedError'
                ? 'Let the browser use the microphone to record a note'
                : 'The note could not be recorded')
            )
          )
        ),
        if_($src)(
          () => audio({
            src: $src,
            controls: true
          })
        )
      )
    )
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** By the microphone of the device. The next press ends it, and the note is there to listen to */
export const Default: Story = {}

/** The time goes on, and the button now ends it. It opens no microphone: the note is made for the story */
export const Recording: Story = {
  args: {
    async createMediaRecorder() {
      const recording = await fetch(createRecording(3))

      return createFakeRecorder(await recording.blob())
    }
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByRole('button'))
  }
}

/** The person has not let the browser use the microphone. The next press asks again */
export const Refused: Story = {
  beforeEach() {
    const microphone = spyOn(navigator.mediaDevices, 'getUserMedia').mockImplementation(() => (
      Promise.reject(new DOMException('Permission denied', 'NotAllowedError'))
    ))

    return () => microphone.mockRestore()
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByRole('button'))
  }
}

/** Its form is in flight: it starts nothing. What it records already it can still stop */
export const Busy: Story = {
  args: {
    busy: true
  }
}
