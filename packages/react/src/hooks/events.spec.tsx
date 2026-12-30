import {
  describe,
  expect,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import { useState } from 'react'
import {
  render,
  screen
} from '@testing-library/react'
import {
  createDrag,
  transferFiles
} from '../shared/files.mock.ts'
import {
  useFileDropGuard,
  useSecondPressGuard
} from './index.ts'

function FileDropGuard() {
  useFileDropGuard()

  return null
}

function drag() {
  const event = createDrag('dragover', transferFiles(new File([''], 'basil.png')))

  document.body.dispatchEvent(event)

  return event
}

function Guard() {
  useSecondPressGuard()

  return null
}

interface QuestionProps {
  guarded: boolean
  onDelete(): void
}

/** `Delete` comes to where `Cancel` was as that is pressed, and the guard is rendered again by that press */
function Question({ guarded, onDelete }: QuestionProps) {
  const [cancelled, setCancelled] = useState(false)

  return (
    <>
      {guarded && <Guard/>}
      {!cancelled && (
        <button
          type='button'
          onClick={() => setCancelled(true)}
        >
          Cancel
        </button>
      )}
      {cancelled && (
        <button
          type='button'
          onClick={onDelete}
        >
          Delete
        </button>
      )}
    </>
  )
}

describe('react', () => {
  describe('hooks', () => {
    describe('events', () => {
      describe('useFileDropGuard', () => {
        it('should refuse files that nothing takes until the component has gone', () => {
          const { unmount } = render(
            <FileDropGuard/>
          )

          expect(drag().defaultPrevented).toBe(true)

          unmount()

          expect(drag().defaultPrevented).toBe(false)
        })
      })

      describe('useSecondPressGuard', () => {
        it('should keep the second press of a double one from what has come under the pointer', async () => {
          const onDelete = vi.fn()

          render(
            <Question
              guarded
              onDelete={onDelete}
            />
          )
          await userEvent.dblClick(screen.getByText('Cancel'))

          expect(screen.getByText('Delete')).toBeVisible()
          expect(onDelete).not.toHaveBeenCalled()
        })

        it('should let it through once the component has gone', async () => {
          const onDelete = vi.fn()
          const { rerender } = render(
            <Question
              guarded
              onDelete={onDelete}
            />
          )

          rerender(
            <Question
              guarded={false}
              onDelete={onDelete}
            />
          )
          await userEvent.dblClick(screen.getByText('Cancel'))

          expect(onDelete).toHaveBeenCalledOnce()
        })
      })
    })
  })
})
