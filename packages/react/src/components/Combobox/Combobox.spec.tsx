import {
  createRef,
  useState
} from 'react'
import {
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
} from '@testing-library/react'
import type { ButtonProps } from '../Button/index.ts'
import {
  Form,
  FormControl,
  FormField,
  FormLabel
} from '../Form/index.ts'
import { Status } from '../Status/index.ts'
import {
  type ComboboxInputProps,
  type ComboboxOptionProps,
  type ComboboxPopoverProps,
  type ComboboxProps,
  Combobox,
  ComboboxInput,
  ComboboxList,
  ComboboxOption,
  ComboboxPopover
} from './Combobox.tsx'

const PLANTS = [
  'Basil',
  'Bay laurel',
  'Mint'
]

interface PlantsProps extends Omit<ComboboxProps, 'children'>, Pick<ComboboxInputProps, 'busy' | 'readOnly' | 'onClick' | 'onKeyDown'>, Pick<ComboboxPopoverProps, 'onClose'> {
  plants?: string[]
  searching?: boolean
  onChoose?: ButtonProps['onClick']
  onSubmit?(text: string): void
}

function Plants({
  plants = PLANTS,
  searching,
  autoHighlight,
  onChoose,
  onClose,
  onSubmit,
  ...props
}: PlantsProps) {
  const [text, setText] = useState('')
  const matches = plants.filter(plant => plant.toLowerCase().startsWith(text.toLowerCase()))

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.(text)
      }}
    >
      <Combobox autoHighlight={autoHighlight}>
        <ComboboxInput
          value={text}
          onChange={event => setText(event.target.value)}
          aria-label='Plant'
          {...props}
        />
        {matches.length > 0 && (
          <ComboboxPopover
            data-testid='popover'
            onClose={onClose}
          >
            <ComboboxList
              aria-label='Plants'
              aria-busy={searching}
            >
              {matches.map(plant => (
                <ComboboxOption
                  key={plant}
                  onClick={(event) => {
                    setText(plant)
                    onChoose?.(event)
                  }}
                >
                  {plant}
                </ComboboxOption>
              ))}
            </ComboboxList>
          </ComboboxPopover>
        )}
      </Combobox>
      <button>Add</button>
    </form>
  )
}

function getField() {
  return screen.getByRole<HTMLInputElement>('combobox')
}

function getOptions() {
  return screen.queryAllByRole('option').map(option => option.textContent)
}

function getHighlighted() {
  return document.querySelector('[aria-selected=true]')?.textContent
}

function isOpen() {
  return screen.getByTestId('popover').matches(':popover-open')
}

describe('react', () => {
  describe('components', () => {
    describe('Combobox', () => {
      it('should be a field that suggests from a list', async () => {
        render(
          <Plants/>
        )

        expect(getField()).toHaveAttribute('aria-autocomplete', 'list')
        expect(getField()).toHaveAttribute('aria-expanded', 'false')
        expect(getField()).toHaveAttribute('autocomplete', 'off')
        expect(getField()).toHaveAttribute('spellcheck', 'false')

        await userEvent.click(getField())

        expect(getField()).toHaveAttribute('aria-expanded', 'true')
        expect(getField()).toHaveAttribute('aria-controls', screen.getByRole('listbox').id)
        expect(screen.getByRole('listbox')).toHaveAccessibleName('Plants')
      })

      it('should open as the person types or presses the field, and not by focus', async () => {
        render(
          <Plants/>
        )
        await userEvent.tab()

        expect(getField()).toHaveFocus()
        expect(isOpen()).toBe(false)

        await userEvent.keyboard('b')

        expect(isOpen()).toBe(true)
        expect(getOptions()).toEqual(['Basil', 'Bay laurel'])
        expect(getHighlighted()).toBe(undefined)

        await userEvent.keyboard('{Escape}')

        expect(isOpen()).toBe(false)
        expect(getField()).toHaveValue('b')

        await userEvent.click(getField())

        expect(isOpen()).toBe(true)
      })

      it('should stay closed when a press on the field is prevented', async () => {
        render(
          <Plants onClick={event => event.preventDefault()}/>
        )
        await userEvent.click(getField())

        expect(isOpen()).toBe(false)
      })

      it('should stay closed at a key that is prevented', async () => {
        render(
          <Plants onKeyDown={event => event.preventDefault()}/>
        )
        getField().focus()
        await userEvent.keyboard('{ArrowDown}')

        expect(isOpen()).toBe(false)
      })

      it('should open by a button of the application, with the on-screen keyboard down', async () => {
        render(
          <>
            <Plants/>
            <button onClick={() => getField().click()}>Show plants</button>
          </>
        )
        await userEvent.click(screen.getByText('Show plants'))

        expect(isOpen()).toBe(true)
        expect(getField()).toHaveFocus()
        expect(getField()).toHaveAttribute('inputmode', 'none')

        await userEvent.keyboard('{ArrowDown}')

        expect(getHighlighted()).toBe('Basil')

        await userEvent.click(getField())

        expect(getHighlighted()).toBe('Basil')
        expect(getField()).not.toHaveAttribute('inputmode', 'none')
      })

      it('should open by the arrows and go through the options, with focus in the field', async () => {
        render(
          <Plants/>
        )
        await userEvent.tab()
        await userEvent.keyboard('{ArrowUp}')

        expect(getHighlighted()).toBe('Mint')

        await userEvent.keyboard('{ArrowDown}')

        expect(getHighlighted()).toBe('Basil')
        expect(getField()).toHaveFocus()
        expect(getField()).toHaveAttribute('aria-activedescendant', screen.getByText('Basil').id)
      })

      it('should send the text by Enter when an arrow has asked for an option before it', async () => {
        const onSubmit = vi.fn()
        const { rerender } = render(
          <Plants
            plants={[]}
            onSubmit={onSubmit}
          />
        )

        await userEvent.tab()
        await userEvent.keyboard('{ArrowDown}b')
        rerender(
          <Plants onSubmit={onSubmit}/>
        )
        await userEvent.keyboard('{Enter}')

        expect(onSubmit).toHaveBeenCalledExactlyOnceWith('b')
      })

      it('should take the option by Enter, and not send the form', async () => {
        const onSubmit = vi.fn()

        render(
          <Plants onSubmit={onSubmit}/>
        )
        await userEvent.tab()
        await userEvent.keyboard('b{ArrowDown}{ArrowDown}{Enter}')

        expect(getField()).toHaveValue('Bay laurel')
        expect(getField()).toHaveFocus()
        expect(isOpen()).toBe(false)
        expect(onSubmit).not.toHaveBeenCalled()

        await userEvent.keyboard('{Enter}')

        expect(onSubmit).toHaveBeenCalledExactlyOnceWith('Bay laurel')
      })

      it('should leave the caret at the end of the text taken', async () => {
        render(
          <Plants/>
        )
        await userEvent.tab()
        await userEvent.keyboard('b{ArrowDown}{Enter}')

        expect(getField().selectionStart).toBe('Basil'.length)
      })

      it('should send the text by Enter with no option highlighted', async () => {
        const onSubmit = vi.fn()

        render(
          <Plants onSubmit={onSubmit}/>
        )
        await userEvent.tab()
        await userEvent.keyboard('ba{Enter}')

        expect(onSubmit).toHaveBeenCalledExactlyOnceWith('ba')
        expect(isOpen()).toBe(false)
      })

      it('should highlight the first option by itself when asked', async () => {
        const onSubmit = vi.fn()

        render(
          <Plants
            autoHighlight
            onSubmit={onSubmit}
          />
        )
        await userEvent.click(getField())

        expect(getHighlighted()).toBe('Basil')

        await userEvent.keyboard('m')

        expect(getHighlighted()).toBe('Mint')

        await userEvent.keyboard('{Enter}')

        expect(getField()).toHaveValue('Mint')
        expect(onSubmit).not.toHaveBeenCalled()
      })

      it('should highlight none of the options of the former text', async () => {
        const onSubmit = vi.fn()
        const { rerender } = render(
          <Plants
            autoHighlight
            onSubmit={onSubmit}
            searching
          />
        )

        await userEvent.click(getField())
        await userEvent.keyboard('{Enter}')

        expect(isOpen()).toBe(true)
        expect(getHighlighted()).toBe(undefined)
        expect(onSubmit).not.toHaveBeenCalled()

        rerender(
          <Plants autoHighlight/>
        )
        await waitFor(() => expect(getHighlighted()).toBe('Basil'))
      })

      it('should take a pressed option with focus left in the field', async () => {
        const onClose = vi.fn()

        render(
          <Plants onClose={onClose}/>
        )
        await userEvent.click(getField())
        await userEvent.click(screen.getByText('Mint'))

        expect(getField()).toHaveValue('Mint')
        expect(getField()).toHaveFocus()
        expect(isOpen()).toBe(false)
        await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
      })

      it('should stay open when the option prevents that', async () => {
        render(
          <Plants onChoose={event => event.preventDefault()}/>
        )
        await userEvent.click(getField())
        await userEvent.click(screen.getByText('Mint'))

        expect(isOpen()).toBe(true)
      })

      it('should close as focus goes on by Tab', async () => {
        render(
          <Plants/>
        )
        await userEvent.click(getField())
        await userEvent.tab()

        expect(screen.getByText('Add')).toHaveFocus()
        expect(isOpen()).toBe(false)
      })

      it('should show the options that come later', async () => {
        const { rerender } = render(
          <Plants plants={[]}/>
        )

        await userEvent.tab()
        await userEvent.keyboard('{ArrowDown}')

        expect(getField()).toHaveAttribute('aria-expanded', 'false')

        rerender(
          <Plants/>
        )
        await waitFor(() => expect(getHighlighted()).toBe('Basil'))

        expect(isOpen()).toBe(true)
      })

      it('should highlight none by a press after an arrow that has had nothing to show', async () => {
        const { rerender } = render(
          <Plants plants={[]}/>
        )

        await userEvent.tab()
        await userEvent.keyboard('{ArrowDown}')
        await userEvent.click(getField())
        rerender(
          <Plants/>
        )
        await waitFor(() => expect(getField()).toHaveAttribute('aria-expanded', 'true'))

        expect(getHighlighted()).toBeUndefined()
      })

      it('should stay closed as options come after Enter, and once focus has gone', async () => {
        const { rerender } = render(
          <Plants plants={[]}/>
        )

        await userEvent.tab()
        await userEvent.keyboard('b{Enter}')
        rerender(
          <Plants/>
        )

        expect(isOpen()).toBe(false)

        rerender(
          <Plants plants={[]}/>
        )
        await userEvent.keyboard('a')
        await userEvent.tab()
        rerender(
          <Plants/>
        )

        expect(isOpen()).toBe(false)
      })

      it('should show words with no options, and not call that expanded', async () => {
        const onSubmit = vi.fn(event => event.preventDefault())

        render(
          <form onSubmit={onSubmit}>
            <Combobox>
              <ComboboxInput aria-label='Plant'/>
              <ComboboxPopover data-testid='popover'>
                <Status>Nothing found</Status>
                <button>Add it</button>
              </ComboboxPopover>
            </Combobox>
          </form>
        )
        await userEvent.tab()
        await userEvent.keyboard('b')

        expect(isOpen()).toBe(true)
        expect(getField()).toHaveAttribute('aria-expanded', 'false')

        await userEvent.tab()

        expect(screen.getByText('Add it')).toHaveFocus()
        expect(isOpen()).toBe(true)
      })

      it('should open for no value it cannot take, and close as it comes to that', async () => {
        const { rerender } = render(
          <Plants busy/>
        )

        await userEvent.click(getField(), {
          force: true
        })
        await userEvent.keyboard('{ArrowDown}')

        expect(isOpen()).toBe(false)

        rerender(
          <Plants/>
        )
        await userEvent.click(getField())

        expect(isOpen()).toBe(true)

        rerender(
          <Plants readOnly/>
        )
        await waitFor(() => expect(isOpen()).toBe(false))
      })

      it('should call the handlers of its consumer', async () => {
        const onInput = vi.fn()
        const onClick = vi.fn()
        const onKeyDown = vi.fn(event => event.preventDefault())
        const onBlur = vi.fn()

        render(
          <Combobox>
            <ComboboxInput
              onInput={onInput}
              onClick={onClick}
              onKeyDown={onKeyDown}
              onBlur={onBlur}
              aria-label='Plant'
            />
            <ComboboxPopover data-testid='popover'>
              <ComboboxList aria-label='Plants'/>
            </ComboboxPopover>
          </Combobox>
        )
        await userEvent.tab()
        await userEvent.keyboard('{ArrowDown}')

        expect(onKeyDown).toHaveBeenCalledOnce()
        expect(isOpen()).toBe(false)

        await userEvent.fill(getField(), 'Basil')
        await userEvent.click(getField())
        await userEvent.click(document.body)

        expect(onInput).toHaveBeenCalledOnce()
        expect(onClick).toHaveBeenCalledOnce()
        expect(onBlur).toHaveBeenCalledOnce()
      })

      it('should hand on what a form says of its field', () => {
        render(
          <Form busy>
            <FormField
              id='plant'
              invalid
            >
              <FormLabel>Plant</FormLabel>
              <Combobox>
                <FormControl as={ComboboxInput}/>
              </Combobox>
            </FormField>
          </Form>
        )

        expect(getField()).toHaveAccessibleName('Plant')
        expect(getField()).toHaveAttribute('aria-disabled', 'true')
        expect(getField()).toHaveAttribute('aria-invalid', 'true')
      })

      it('should start the words of an option where those of the others do', async () => {
        render(
          <Plants/>
        )
        await userEvent.click(getField())

        const range = document.createRange()
        const lefts = screen.getAllByRole('option').map((option) => {
          range.selectNodeContents(option)

          return Math.round(range.getBoundingClientRect().left)
        })

        expect(lefts).toEqual(PLANTS.map(() => lefts[0]))
      })

      it('should take a link and a disabled option', async () => {
        const onClick = vi.fn()

        render(
          <Combobox>
            <ComboboxInput aria-label='Plant'/>
            <ComboboxPopover>
              <ComboboxList aria-label='Plants'>
                <ComboboxOption disabled>Cactus</ComboboxOption>
                <ComboboxOption
                  as='a'
                  id='basil'
                  href='#basil'
                  onClick={event => onClick(event.currentTarget.hash)}
                >
                  Basil
                </ComboboxOption>
              </ComboboxList>
            </ComboboxPopover>
          </Combobox>
        )
        await userEvent.tab()
        await userEvent.keyboard('{ArrowDown}')

        expect(getField()).toHaveAttribute('aria-activedescendant', 'basil')

        await userEvent.keyboard('{Enter}')

        expect(onClick).toHaveBeenCalledWith('#basil')
        expect(location.hash).toBe('#basil')

        history.replaceState(null, '', ' ')
      })

      it('should give its elements to the refs', () => {
        const inputRef = createRef<HTMLInputElement>()
        const popoverRef = createRef<HTMLDivElement>()

        render(
          <Combobox>
            <ComboboxInput
              ref={inputRef}
              aria-label='Plant'
            />
            <ComboboxPopover
              ref={popoverRef}
              data-testid='popover'
            />
          </Combobox>
        )

        expect(inputRef.current).toBe(getField())
        expect(popoverRef.current).toBe(screen.getByTestId('popover'))
      })

      it('should refuse by its types what is its own', () => {
        expectTypeOf<'textbox'>().not.toExtend<ComboboxInputProps['aria-autocomplete']>()
        expectTypeOf<true>().not.toExtend<ComboboxInputProps['aria-expanded']>()
        expectTypeOf<ComboboxInputProps>().not.toHaveProperty('list')
        expectTypeOf<ComboboxPopoverProps>().not.toHaveProperty('open')
        expectTypeOf<0>().not.toExtend<ComboboxOptionProps['tabIndex']>()
        expectTypeOf<true>().not.toExtend<ComboboxOptionProps['aria-selected']>()
      })
    })
  })
})
