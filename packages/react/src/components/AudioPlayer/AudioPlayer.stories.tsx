import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { createRecording } from '../../shared/recording.mock.ts'
import {
  AudioPlayer,
  AudioPlayerButton,
  AudioPlayerPosition,
  useAudioPlayer
} from './AudioPlayer.tsx'

const RECORDING = createRecording(42)
// The look is the application's
const STYLES = `
  .note {
    display: flex;
    gap: 12px;
    align-items: center;
    /* It fits a phone */
    inline-size: min(360px, calc(100vw - 32px));
    font-variant-numeric: tabular-nums;
  }

  .note > [type=range] {
    flex: auto;
    min-inline-size: 0;
  }
`

function formatTime(seconds = 0) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

const meta = {
  title: 'Components/AudioPlayer',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    src: {
      control: 'text'
    },
    busy: {
      control: 'boolean'
    }
  },
  args: {
    src: RECORDING,
    busy: false
  },
  render: function Render({ src, busy }) {
    const {
      player,
      playing,
      failed,
      time,
      duration
    } = useAudioPlayer()
    let label = `Play the note, ${formatTime(duration)}`
    let text = 'Play'

    if (failed) {
      label = 'Try again to load the note'
      text = 'Try again'
    } else if (playing) {
      label = 'Pause the note'
      text = 'Pause'
    }

    return (
      <>
        <style>
          {STYLES}
        </style>
        <AudioPlayer
          className='note'
          player={player}
          src={src}
        >
          <AudioPlayerButton
            busy={busy}
            aria-label={label}
          >
            {text}
          </AudioPlayerButton>
          {failed
            ? <span role='alert'>The note could not be loaded</span>
            : (
              <>
                <AudioPlayerPosition
                  busy={busy}
                  aria-label='Position'
                  aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
                />
                <span aria-hidden>
                  {`${formatTime(time)} / ${formatTime(duration)}`}
                </span>
              </>
            )}
        </AudioPlayer>
      </>
    )
  }
} satisfies Meta<{
  src: string
  busy: boolean
}>

export default meta

type Story = StoryObj<typeof meta>

/** The position goes on with the recording. An arrow moves it by five seconds, and a finger or a mouse to where it is let go of */
export const Default: Story = {}

/** The button loads it again. As it fails, focus goes there from the position */
export const Failed: Story = {
  args: {
    src: 'data:audio/wav,'
  }
}

/** Waiting for work in flight: the button and the position keep focus and do nothing */
export const Busy: Story = {
  args: {
    busy: true
  }
}
