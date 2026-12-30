import {
  beforeAll,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen,
  waitFor
} from '@nanoviews/testing-library'
import {
  type Accessor,
  not,
  signal,
  when
} from 'nanoviews/store'
import {
  component$,
  fragment,
  output,
  if_
} from 'nanoviews'
import type { AudioState } from '@b6x/common/components/AudioPlayer'
import { createRecording } from '../../shared/recording.mock.ts'
import {
  type AudioPlayerButtonProps,
  type AudioPlayerPositionProps,
  type AudioPlayerProps,
  type AudioPlayerStore,
  AudioPlayer,
  AudioPlayerButton,
  AudioPlayerPosition,
  useAudioPlayer,
  useAudioPlayerContext
} from './AudioPlayer.ts'

const LENGTH = 20
let recording: string

interface NoteProps extends Omit<AudioPlayerProps, 'player'> {
  button?: AudioPlayerButtonProps
  position?: AudioPlayerPositionProps
}

const Note = component$(({
  button,
  position,
  ...props
}: NoteProps, children) => {
  const {
    player,
    $playing,
    $failed,
    $time,
    $duration
  } = useAudioPlayer()

  return (
    AudioPlayer({
      src: recording,
      ...props,
      player
    })(
      AudioPlayerButton(button)(
        () => {
          if ($failed()) {
            return 'Try again'
          }

          return $playing() ? 'Pause' : 'Play'
        }
      ),
      if_(not($failed))(
        () => AudioPlayerPosition({
          ...position,
          'aria-label': 'Position',
          'aria-valuetext': () => `${Math.floor($time())} of ${$duration() ?? 'some'} seconds`
        })
      ),
      ...children
    )
  )
})
// A part of a kit, with nothing of the recording in its props
const KitPart = component$(() => {
  const {
    $playing,
    $failed,
    $time,
    $duration
  } = useAudioPlayerContext()

  return (
    output()(
      () => JSON.stringify({
        playing: $playing(),
        failed: $failed(),
        time: $time(),
        duration: $duration()
      })
    )
  )
})

function getTold() {
  return JSON.parse(screen.getByRole('status').textContent) as AudioState
}

interface DraftProps {
  $src: Accessor<string | undefined>
}

// It stays as its recording goes
const Draft = component$(({ $src }: DraftProps) => {
  const {
    player,
    $failed
  } = useAudioPlayer()

  return (
    fragment(
      output()(when($failed, 'Failed', 'Not failed')),
      if_($src)(
        () => (
          AudioPlayer({
            player,
            src: $src
          })(
            if_($failed)(
              () => AudioPlayerButton()('Try again'),
              () => AudioPlayerPosition({
                'aria-label': 'Position'
              })
            )
          )
        )
      )
    )
  )
})

function getAudio() {
  return document.querySelector('audio')!
}

function getPosition() {
  return screen.getByRole<HTMLInputElement>('slider', {
    name: 'Position'
  })
}

async function waitForLength() {
  await waitFor(() => expect(getPosition()).toHaveAttribute('max', String(LENGTH * 1000)))
}

describe('nanoviews', () => {
  describe('components', () => {
    describe('AudioPlayer', () => {
      beforeAll(() => {
        recording = createRecording(LENGTH)
      })

      it('should play the recording and pause it by the button', async () => {
        render(Note())
        await userEvent.click(screen.getByRole('button', {
          name: 'Play'
        }))

        const pause = await screen.findByRole('button', {
          name: 'Pause'
        })

        expect(getAudio().paused).toBe(false)

        await userEvent.click(pause)

        expect(await screen.findByRole('button', {
          name: 'Play'
        })).toHaveFocus()
        expect(getAudio().paused).toBe(true)
      })

      it('should tell the length once it is known, and the time as it goes on', async () => {
        render(Note())

        expect(getPosition()).toHaveAttribute('aria-valuetext', '0 of some seconds')

        await waitForLength()

        expect(getPosition()).toHaveAttribute('aria-valuetext', '0 of 20 seconds')

        getAudio().currentTime = 7.5

        await waitFor(() => expect(getPosition()).toHaveValue('7500'))
        expect(getPosition()).toHaveAttribute('aria-valuetext', '7 of 20 seconds')
      })

      it('should stand at a place that is known before the length', async () => {
        render(Note())
        getAudio().currentTime = 7.5
        await waitForLength()

        expect(getPosition()).toHaveValue('7500')
      })

      it('should go where the position is moved', async () => {
        const onInput = vi.fn()

        render(Note({
          position: {
            onInput
          }
        }))
        await waitForLength()
        await userEvent.fill(getPosition(), '12500')

        expect(getAudio().currentTime).toBe(12.5)
        expect(getPosition()).toHaveValue('12500')
        expect(onInput).toHaveBeenCalledOnce()
      })

      it('should go by some seconds at an arrow, and to an end', async () => {
        const onInput = vi.fn()

        render(Note({
          position: {
            onInput
          }
        }))
        await waitForLength()
        getPosition().focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(getAudio().currentTime).toBe(5)
        expect(getPosition()).toHaveValue('5000')
        expect(onInput).toHaveBeenCalledOnce()

        await userEvent.keyboard('{End}{ArrowLeft}')

        expect(getAudio().currentTime).toBe(15)
      })

      it('should go by `step` at an arrow, unless the handler of the consumer prevents it', async () => {
        const onKeyDown = vi.fn()

        render(Note({
          position: {
            step: 2,
            onKeyDown
          }
        }))
        await waitForLength()
        getPosition().focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(getAudio().currentTime).toBe(2)

        onKeyDown.mockImplementation(event => event.preventDefault())
        await userEvent.keyboard('{ArrowRight}')

        expect(getAudio().currentTime).toBe(2)
      })

      it('should load it again by the button after a failure, and take focus there from the position', async () => {
        const $src = signal(recording)

        render(Note({
          src: $src
        }))
        await waitForLength()
        getPosition().focus()
        $src('/none.wav')

        const retry = await screen.findByRole('button', {
          name: 'Try again'
        })

        expect(retry).toHaveFocus()
        expect(screen.queryByRole('slider')).not.toBeInTheDocument()

        const onLoadStart = vi.fn()

        getAudio().addEventListener('loadstart', onLoadStart)
        await userEvent.click(retry)
        await waitFor(() => expect(onLoadStart).toHaveBeenCalledOnce())
      })

      it('should leave its owner with nothing known of a recording that has gone', async () => {
        const $src = signal<string | undefined>('/none.wav')

        render(Draft({
          $src
        }))
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Failed'))
        $src(undefined)

        expect(screen.getByRole('status')).toHaveTextContent('Not failed')
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
        expect(screen.queryByRole('slider')).not.toBeInTheDocument()
      })

      it('should tell a part in it what the recording does', async () => {
        const $src = signal(recording)

        render(Note({
          src: $src
        })(
          KitPart()
        ))
        await waitForLength()

        expect(getTold()).toEqual({
          playing: false,
          failed: false,
          time: 0,
          duration: LENGTH
        })

        await userEvent.click(screen.getByRole('button'))
        await waitFor(() => expect(getTold().playing).toBe(true))
        getAudio().pause()
        getAudio().currentTime = 7.5

        await waitFor(() => expect(getTold()).toEqual({
          playing: false,
          failed: false,
          time: 7.5,
          duration: LENGTH
        }))

        $src('/none.wav')

        await waitFor(() => expect(getTold().failed).toBe(true))
      })

      it('should do nothing by a press that is prevented', async () => {
        render(Note({
          button: {
            onClick: event => event.preventDefault()
          }
        }))
        await userEvent.click(screen.getByRole('button'))

        expect(getAudio().paused).toBe(true)
      })

      it('should refuse a press and the keys of what is busy', async () => {
        render(Note({
          button: {
            busy: true
          },
          position: {
            busy: true
          }
        }))
        await waitForLength()
        await userEvent.click(screen.getByRole('button'), {
          force: true
        })
        getPosition().focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(getAudio().paused).toBe(true)
        expect(getAudio().currentTime).toBe(0)
      })

      it('should give its `<audio>` the props and `ref`, and derive the ids from its own', () => {
        const ref = vi.fn()

        render(Note({
          ref,
          id: 'note',
          preload: 'none'
        }))

        expect(ref).toHaveBeenCalledExactlyOnceWith(getAudio())
        expect(getAudio()).toHaveAttribute('id', 'note')
        expect(getAudio()).toHaveAttribute('preload', 'none')
        expect(screen.getByRole('button')).toHaveAttribute('id', 'note-button')
        expect(getPosition()).toHaveAttribute('id', 'note-position')
      })

      it('should be one element round its controls, with the class and `style`', () => {
        const { container } = render(Note({
          class: 'note',
          style: {
            columnGap: '12px'
          }
        }))
        const root = screen.getByRole('button').parentElement!

        expect(container.children).toHaveLength(1)
        expect(container.firstElementChild).toBe(root)
        expect(root).toHaveClass('note')
        expect(getComputedStyle(root).columnGap).toBe('12px')
        expect(root).toContainElement(getAudio())
      })

      it('should hide its controls when it is hidden', () => {
        render(Note({
          hidden: true
        }))

        expect(screen.getByText('Play')).not.toBeVisible()
      })

      it('should not take what the recording decides, nor do without a `player`', () => {
        expectTypeOf<AudioPlayerProps>().not.toHaveProperty('controls')
        expectTypeOf<AudioPlayerProps>().toHaveProperty('player').toEqualTypeOf<AudioPlayerStore>()
        expectTypeOf<AudioPlayerButtonProps>().not.toHaveProperty('id')
        expectTypeOf<AudioPlayerPositionProps>().not.toHaveProperty('value')
        expectTypeOf<AudioPlayerPositionProps>().not.toHaveProperty('max')
      })
    })
  })
})
