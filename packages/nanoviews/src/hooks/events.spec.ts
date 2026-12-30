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
} from '@nanoviews/testing-library'
import {
  type Accessor,
  signal
} from 'nanoviews/store'
import {
  button,
  component$,
  fragment,
  if_
} from 'nanoviews'
import {
  createDrag,
  transferFiles
} from '../shared/files.mock.ts'
import {
  useFileDropGuard,
  useSecondPressGuard
} from './index.ts'

const FileDropGuard = component$(() => {
  useFileDropGuard()

  return null
})

function drag() {
  const event = createDrag('dragover', transferFiles(new File([''], 'basil.png')))

  document.body.dispatchEvent(event)

  return event
}

const Guard = component$(() => {
  useSecondPressGuard()

  return null
})

interface QuestionProps {
  $guarded: Accessor<boolean>
  onDelete(): void
}

/** `Delete` comes to where `Cancel` was as that is pressed */
const Question = component$(({ $guarded, onDelete }: QuestionProps) => {
  const $cancelled = signal(false)

  return (
    fragment(
      if_($guarded)(() => Guard()),
      if_($cancelled)(
        () => (
          button({
            type: 'button',
            onClick: onDelete
          })(
            'Delete'
          )
        ),
        () => (
          button({
            type: 'button',
            onClick() {
              $cancelled(true)
            }
          })(
            'Cancel'
          )
        )
      )
    )
  )
})

describe('nanoviews', () => {
  describe('hooks', () => {
    describe('events', () => {
      describe('useFileDropGuard', () => {
        it('should refuse files that nothing takes until the component has gone', () => {
          const { unmount } = render(() => FileDropGuard())

          expect(drag().defaultPrevented).toBe(true)

          unmount()

          expect(drag().defaultPrevented).toBe(false)
        })
      })

      describe('useSecondPressGuard', () => {
        it('should keep the second press of a double one from what has come under the pointer', async () => {
          const onDelete = vi.fn()

          render(Question({
            $guarded: signal(true),
            onDelete
          }))
          await userEvent.dblClick(screen.getByText('Cancel'))

          expect(screen.getByText('Delete')).toBeVisible()
          expect(onDelete).not.toHaveBeenCalled()
        })

        it('should let it through once the component has gone', async () => {
          const onDelete = vi.fn()
          const $guarded = signal(true)

          render(Question({
            $guarded,
            onDelete
          }))
          $guarded(false)
          await userEvent.dblClick(screen.getByText('Cancel'))

          expect(onDelete).toHaveBeenCalledOnce()
        })
      })
    })
  })
})
