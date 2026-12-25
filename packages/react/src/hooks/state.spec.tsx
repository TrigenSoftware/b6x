import {
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  act,
  render,
  renderHook,
  screen
} from '@testing-library/react'
import { Checkbox } from '../components/Checkbox/index.ts'
import { Radio } from '../components/Radio/index.ts'
import { Select } from '../components/Select/index.ts'
import { TextArea } from '../components/TextArea/index.ts'
import { TextInput } from '../components/TextInput/index.ts'
import {
  useCheckboxGroupState,
  useCheckboxState,
  useNumberState,
  useRadioState,
  useTextState
} from './index.ts'

type Size = 'S' | 'M' | 'L'

const sizes: Size[] = ['S', 'M', 'L']

describe('react', () => {
  describe('hooks', () => {
    describe('state', () => {
      describe('useTextState', () => {
        function Search() {
          const [search, setSearch, searchProps] = useTextState('b')

          return (
            <>
              <TextInput
                aria-label='Search'
                {...searchProps}
              />
              <button
                type='button'
                onClick={() => setSearch('')}
              >
                Clear
              </button>
              <output>
                {search}
              </output>
            </>
          )
        }

        it('should hold the text of an input', async () => {
          render(
            <Search/>
          )

          const field = screen.getByRole('textbox')

          expect(field).toHaveValue('b')

          await userEvent.type(field, '6x')

          expect(field).toHaveValue('b6x')
          expect(screen.getByRole('status')).toHaveTextContent('b6x')
        })

        it('should write to the input by its setter', async () => {
          render(
            <Search/>
          )
          await userEvent.click(screen.getByRole('button'))

          expect(screen.getByRole('textbox')).toHaveValue('')
          expect(screen.getByRole('status')).toBeEmptyDOMElement()
        })

        it('should hold the text of a text area', async () => {
          const Note = () => {
            const [note, , noteProps] = useTextState('')

            return (
              <>
                <TextArea
                  aria-label='Note'
                  {...noteProps}
                />
                <output>
                  {note}
                </output>
              </>
            )
          }

          render(
            <Note/>
          )
          await userEvent.type(screen.getByRole('textbox'), 'Rinsed')

          expect(screen.getByRole('status')).toHaveTextContent('Rinsed')
        })

        it('should hold the option of a select', async () => {
          const Sort = () => {
            const [sort, , sortProps] = useTextState('new')

            return (
              <>
                <Select
                  aria-label='Sort'
                  {...sortProps}
                >
                  <option value='new'>New</option>
                  <option value='old'>Old</option>
                </Select>
                <output>
                  {sort}
                </output>
              </>
            )
          }

          render(
            <Sort/>
          )
          await userEvent.selectOptions(screen.getByRole('combobox'), 'old')

          expect(screen.getByRole('status')).toHaveTextContent('old')
        })

        it('should start with what a function gives', () => {
          const { result } = renderHook(() => useTextState(() => 'b6x'))

          expect(result.current[0]).toBe('b6x')
        })
      })

      describe('useNumberState', () => {
        function Amount({ initial }: { initial?: number }) {
          const [amount, setAmount, amountProps] = useNumberState(initial)

          return (
            <>
              <TextInput
                aria-label='Amount'
                step='any'
                {...amountProps}
              />
              <button
                type='button'
                onClick={() => setAmount(undefined)}
              >
                Clear
              </button>
              <output>
                {String(amount)}
              </output>
            </>
          )
        }

        it('should hold a number', async () => {
          render(
            <Amount/>
          )

          const field = screen.getByRole('spinbutton')

          expect(field).toHaveValue(null)
          expect(screen.getByRole('status')).toHaveTextContent('undefined')

          await userEvent.type(field, '-1.50')

          // The text stays as it is typed
          expect(field).toHaveDisplayValue('-1.50')
          expect(screen.getByRole('status')).toHaveTextContent('-1.5')
        })

        it('should hold zero', () => {
          render(
            <Amount initial={0}/>
          )

          expect(screen.getByRole('spinbutton')).toHaveValue(0)
        })

        it('should be undefined when the input is empty', async () => {
          render(
            <Amount initial={5}/>
          )
          await userEvent.clear(screen.getByRole('spinbutton'))

          expect(screen.getByRole('status')).toHaveTextContent('undefined')
        })

        it('should empty the input by its setter', async () => {
          render(
            <Amount initial={5}/>
          )
          await userEvent.click(screen.getByRole('button'))

          expect(screen.getByRole('spinbutton')).toHaveValue(null)
        })
      })

      describe('useCheckboxState', () => {
        it('should hold whether a checkbox is ticked', async () => {
          const Terms = () => {
            const [agreed, setAgreed, agreedProps] = useCheckboxState(false)

            return (
              <>
                <Checkbox
                  aria-label='Accept'
                  {...agreedProps}
                />
                <button
                  type='button'
                  onClick={() => setAgreed(false)}
                >
                  Reset
                </button>
                <output>
                  {String(agreed)}
                </output>
              </>
            )
          }

          render(
            <Terms/>
          )

          const checkbox = screen.getByRole('checkbox')

          expect(checkbox).not.toBeChecked()

          await userEvent.click(checkbox)

          expect(checkbox).toBeChecked()
          expect(screen.getByRole('status')).toHaveTextContent('true')

          await userEvent.click(screen.getByRole('button'))

          expect(checkbox).not.toBeChecked()
        })
      })

      describe('useCheckboxGroupState', () => {
        function Sizes({ initial = [] }: { initial?: Size[] }) {
          const [chosen, setChosen, getSizeProps] = useCheckboxGroupState<Size>(initial)

          return (
            <>
              {sizes.map(size => (
                <Checkbox
                  key={size}
                  aria-label={size}
                  {...getSizeProps(size)}
                />
              ))}
              <button
                type='button'
                onClick={() => setChosen(sizes)}
              >
                All
              </button>
              <output>
                {chosen.join(' ')}
              </output>
            </>
          )
        }

        function getCheckbox(name: Size) {
          return screen.getByRole('checkbox', {
            name
          })
        }

        it('should hold the values of the ticked checkboxes, as they were ticked', async () => {
          render(
            <Sizes/>
          )

          sizes.forEach(size => expect(getCheckbox(size)).not.toBeChecked())

          await userEvent.click(getCheckbox('L'))
          await userEvent.click(getCheckbox('S'))

          expect(getCheckbox('L')).toBeChecked()
          expect(getCheckbox('M')).not.toBeChecked()
          expect(getCheckbox('L')).toHaveAttribute('value', 'L')
          expect(screen.getByRole('status')).toHaveTextContent('L S')

          await userEvent.click(getCheckbox('L'))

          expect(getCheckbox('L')).not.toBeChecked()
          expect(screen.getByRole('status')).toHaveTextContent('S')
        })

        it('should start with the values it is given', () => {
          render(
            <Sizes initial={['M']}/>
          )

          expect(getCheckbox('M')).toBeChecked()
          expect(getCheckbox('S')).not.toBeChecked()
        })

        it('should tick by its setter', async () => {
          render(
            <Sizes/>
          )
          await userEvent.click(screen.getByRole('button'))

          sizes.forEach(size => expect(getCheckbox(size)).toBeChecked())
        })

        it('should be typed by the values of the group', () => {
          const { result: text } = renderHook(() => useCheckboxGroupState(['S']))
          const { result: size } = renderHook(() => useCheckboxGroupState<Size>([]))

          expectTypeOf(text.current[0]).toEqualTypeOf<string[]>()
          expectTypeOf(size.current[0]).toEqualTypeOf<Size[]>()
          expectTypeOf(size.current[2]).parameter(0).toEqualTypeOf<Size>()
        })
      })

      describe('useRadioState', () => {
        function Sizes({ initial }: { initial?: Size }) {
          const [size, , getSizeProps] = useRadioState<Size>(initial)

          return (
            <>
              {sizes.map(size => (
                <Radio
                  key={size}
                  aria-label={size}
                  name='size'
                  {...getSizeProps(size)}
                />
              ))}
              <output>
                {size}
              </output>
            </>
          )
        }

        function getRadio(name: Size) {
          return screen.getByRole('radio', {
            name
          })
        }

        it('should hold the value of the chosen radio', async () => {
          render(
            <Sizes initial='S'/>
          )

          expect(getRadio('S')).toBeChecked()

          await userEvent.click(getRadio('M'))

          expect(getRadio('M')).toBeChecked()
          expect(getRadio('S')).not.toBeChecked()
          expect(getRadio('M')).toHaveAttribute('value', 'M')
          expect(screen.getByRole('status')).toHaveTextContent('M')
        })

        it('should start with none chosen without a value', () => {
          render(
            <Sizes/>
          )

          sizes.forEach(size => expect(getRadio(size)).not.toBeChecked())
        })

        it('should choose by its setter', () => {
          const { result } = renderHook(() => useRadioState<Size>('S'))

          act(() => result.current[1]('L'))

          expect(result.current[2]('L').checked).toBe(true)
          expect(result.current[2]('S').checked).toBe(false)
        })

        it('should be typed by the values of the group', () => {
          const { result: text } = renderHook(() => useRadioState('S'))
          const { result: size } = renderHook(() => useRadioState<Size>('S'))
          const { result: none } = renderHook(() => useRadioState<Size>())

          expectTypeOf(text.current[0]).toEqualTypeOf<string>()
          expectTypeOf(size.current[0]).toEqualTypeOf<Size>()
          expectTypeOf(size.current[2]).parameter(0).toEqualTypeOf<Size>()
          expectTypeOf(none.current[0]).toEqualTypeOf<Size | undefined>()
        })
      })
    })
  })
})
