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
import { TextInput } from '../TextInput/index.ts'
import { InputGroup } from './InputGroup.tsx'

// Lays the words beside the control
const ROW = {
  display: 'flex'
}

/**
 * Press the words of the group, which let it through to what is under them
 * @param text - The words.
 */
async function pressWords(text: string) {
  const group = screen.getByTestId('group')
  const { x, y } = group.getBoundingClientRect()
  const words = screen.getByText(text).getBoundingClientRect()

  await userEvent.click(group, {
    position: {
      x: words.x + words.width / 2 - x,
      y: words.y + words.height / 2 - y
    }
  })
}

describe('react', () => {
  describe('components', () => {
    describe('InputGroup', () => {
      it('should render start and end around the control', () => {
        render(
          <InputGroup
            data-testid='group'
            start='@'
            end='.com'
          >
            <TextInput aria-label='Site'/>
          </InputGroup>
        )

        const [start, control, end] = screen.getByTestId('group').children

        expect(start).toHaveAttribute('data-part', 'start')
        expect(start).toHaveTextContent('@')
        expect(control).toBe(screen.getByRole('textbox'))
        expect(end).toHaveAttribute('data-part', 'end')
        expect(end).toHaveTextContent('.com')
      })

      it('should render the control alone without start and end', () => {
        render(
          <InputGroup data-testid='group'>
            <TextInput aria-label='Site'/>
          </InputGroup>
        )

        expect(screen.getByTestId('group').children).toHaveLength(1)
      })

      it('should draw nothing of a slot that holds nothing', () => {
        const Clear = ({ shown }: { shown: boolean }) => shown && 'x'
        const renderGroup = (shown: boolean) => (
          <InputGroup
            data-testid='group'
            end={<Clear shown={shown}/>}
          >
            <TextInput aria-label='Search'/>
          </InputGroup>
        )
        const { rerender } = render(renderGroup(false))
        const slot = screen.getByTestId('group').querySelector('[data-part=end]')

        expect(slot).not.toBeVisible()

        rerender(renderGroup(true))

        expect(slot).toBeVisible()
      })

      it('should give way to a class of the application loaded before it', () => {
        const style = document.createElement('style')

        style.textContent = '.custom { display: grid }'
        document.head.prepend(style)
        render(
          <InputGroup
            className='custom'
            data-testid='group'
          >
            <TextInput aria-label='Site'/>
          </InputGroup>
        )

        expect(getComputedStyle(screen.getByTestId('group'))).toMatchObject({
          display: 'grid',
          isolation: 'isolate'
        })

        style.remove()
      })

      it('should take the place of its control', () => {
        render(
          <p>
            Site
            <TextInput aria-label='Alone'/>
            <InputGroup
              start={(
                <svg
                  width='12'
                  height='12'
                />
              )}
              end={<button type='button'>x</button>}
            >
              <TextInput aria-label='Grouped'/>
            </InputGroup>
          </p>
        )

        const alone = screen.getByRole('textbox', {
          name: 'Alone'
        }).getBoundingClientRect()
        const grouped = screen.getByRole('textbox', {
          name: 'Grouped'
        }).getBoundingClientRect()

        expect(grouped.width).toBe(alone.width)
        expect(grouped.bottom).toBeCloseTo(alone.bottom, 0)
      })

      it('should lay start and end in the middle of the edges of the control', () => {
        render(
          <InputGroup
            start={(
              <span
                style={{
                  blockSize: 12
                }}
                data-testid='icon'
              >
                @
              </span>
            )}
            end='kg'
          >
            <TextInput
              style={{
                blockSize: 80
              }}
              aria-label='Weight'
            />
          </InputGroup>
        )

        const control = screen.getByRole('textbox').getBoundingClientRect()
        const icon = screen.getByTestId('icon').getBoundingClientRect()
        const start = screen.getByTestId('icon').parentElement!.getBoundingClientRect()
        const end = screen.getByText('kg').getBoundingClientRect()
        const center = control.x + control.width / 2

        expect(icon.y + icon.height / 2).toBeCloseTo(control.y + control.height / 2, 0)
        expect(start.left).toBe(control.left)
        expect(start.right).toBeLessThan(center)
        expect(end.left).toBeGreaterThan(center)
        expect(end.right).toBe(control.right)
      })

      it('should size the control by its own width', () => {
        const renderGroup = (inlineSize: number) => (
          <InputGroup
            style={{
              inlineSize
            }}
            start='@'
          >
            <TextInput aria-label='Site'/>
          </InputGroup>
        )
        const { rerender } = render(renderGroup(400))
        const control = screen.getByRole('textbox')

        expect(control.offsetWidth).toBe(400)

        rerender(renderGroup(90))

        expect(control.offsetWidth).toBe(90)
      })

      it('should give a press on an icon to the control', async () => {
        render(
          <InputGroup start={<span data-testid='icon'>@</span>}>
            <TextInput aria-label='Site'/>
          </InputGroup>
        )

        const icon = screen.getByTestId('icon').getBoundingClientRect()
        const control = screen.getByRole('textbox')

        await userEvent.click(control, {
          position: {
            x: icon.x + icon.width / 2 - control.getBoundingClientRect().x,
            y: icon.y + icon.height / 2 - control.getBoundingClientRect().y
          }
        })

        expect(control).toHaveFocus()
      })

      it('should give a press on a button to the button, over a positioned control too', async () => {
        const onClick = vi.fn()

        render(
          <InputGroup
            end={(
              <button
                type='button'
                onClick={onClick}
              >
                Clear
              </button>
            )}
          >
            <TextInput
              style={{
                position: 'relative'
              }}
              aria-label='Search'
            />
          </InputGroup>
        )
        await userEvent.click(screen.getByRole('button'))

        expect(onClick).toHaveBeenCalledOnce()
      })

      it('should leave focus in the control when a button is pressed', async () => {
        const onClick = vi.fn()
        const onBlur = vi.fn()
        const button = (
          <button
            type='button'
            onClick={onClick}
          >
            x
          </button>
        )

        render(
          <InputGroup
            start={button}
            end={button}
          >
            <TextInput
              aria-label='Search'
              onBlur={onBlur}
            />
          </InputGroup>
        )

        const [start, end] = screen.getAllByRole('button')

        screen.getByRole('textbox').focus()
        await userEvent.click(start)
        await userEvent.click(end)

        expect(onClick).toHaveBeenCalledTimes(2)
        expect(onBlur).not.toHaveBeenCalled()
        expect(screen.getByRole('textbox')).toHaveFocus()
      })

      it('should let the keyboard take focus to a button', async () => {
        render(
          <InputGroup end={<button type='button'>Clear</button>}>
            <TextInput aria-label='Search'/>
          </InputGroup>
        )
        screen.getByRole('textbox').focus()
        await userEvent.keyboard('{Tab}')

        expect(screen.getByRole('button')).toHaveFocus()
      })

      it('should give focus to another control in it', async () => {
        render(
          <InputGroup start={<input aria-label='Code'/>}>
            <TextInput aria-label='Phone'/>
          </InputGroup>
        )
        await userEvent.click(screen.getByRole('textbox', {
          name: 'Code'
        }))

        expect(screen.getByRole('textbox', {
          name: 'Code'
        })).toHaveFocus()
      })

      it('should render the element given in as', () => {
        render(
          <InputGroup
            as='label'
            start='Water every'
            end='days'
          >
            <TextInput/>
          </InputGroup>
        )

        expect(screen.getByRole('textbox')).toHaveAccessibleName('Water every days')
      })

      it('should lead a press on its words into the control when it is a label', async () => {
        render(
          <InputGroup
            style={ROW}
            as='label'
            end='days'
            data-testid='group'
          >
            <TextInput/>
          </InputGroup>
        )
        await pressWords('days')

        expect(screen.getByRole('textbox')).toHaveFocus()
      })

      it('should leave focus in the control when the words beside it are pressed', async () => {
        const onBlur = vi.fn()

        render(
          <InputGroup
            style={ROW}
            as='label'
            start='Water every'
            end='days'
            data-testid='group'
          >
            <TextInput onBlur={onBlur}/>
          </InputGroup>
        )
        screen.getByRole('textbox').focus()
        await pressWords('Water every')
        await pressWords('days')

        expect(onBlur).not.toHaveBeenCalled()
        expect(screen.getByRole('textbox')).toHaveFocus()
      })

      it('should call the handler of its own press', async () => {
        const onMouseDown = vi.fn()

        render(
          <InputGroup
            style={ROW}
            end='days'
            data-testid='group'
            onMouseDown={onMouseDown}
          >
            <TextInput aria-label='Water every, days'/>
          </InputGroup>
        )
        await pressWords('days')

        expect(onMouseDown).toHaveBeenCalledOnce()
      })

      it('should be the label of a field in a form', async () => {
        const onBlur = vi.fn()

        render(
          <Form>
            <FormField>
              <InputGroup
                style={ROW}
                as={FormLabel}
                end='days'
                data-testid='group'
              >
                <FormControl
                  as={TextInput}
                  onBlur={onBlur}
                />
              </InputGroup>
            </FormField>
          </Form>
        )

        const control = screen.getByRole('textbox', {
          name: 'days'
        })

        expect(screen.getByTestId('group')).toHaveAttribute('for', control.id)

        await pressWords('days')
        await pressWords('days')

        expect(control).toHaveFocus()
        expect(onBlur).not.toHaveBeenCalled()
      })
    })
  })
})
