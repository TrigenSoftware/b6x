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
import type { CarouselProps } from '../components/Carousel/index.ts'
import { Checkbox } from '../components/Checkbox/index.ts'
import type { MenuProps } from '../components/Menu/index.ts'
import { Radio } from '../components/Radio/index.ts'
import { Select } from '../components/Select/index.ts'
import {
  type TabsProps,
  Tab,
  TabList,
  TabPanel,
  Tabs
} from '../components/Tabs/index.ts'
import { TextArea } from '../components/TextArea/index.ts'
import { TextInput } from '../components/TextInput/index.ts'
import {
  useCheckboxGroupState,
  useCheckboxState,
  useNumberState,
  usePropState,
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
          const [searchProps, search, setSearch] = useTextState('b')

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
            const [noteProps, note] = useTextState('')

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
            const [sortProps, sort] = useTextState('new')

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

          expect(result.current[1]).toBe('b6x')
        })
      })

      describe('useNumberState', () => {
        function Amount({ initial }: { initial?: number }) {
          const [amountProps, amount, setAmount] = useNumberState(initial)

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
            const [agreedProps, agreed, setAgreed] = useCheckboxState(false)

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
          const [getSizeProps, chosen, setChosen] = useCheckboxGroupState<Size>(initial)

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

          expectTypeOf(text.current[1]).toEqualTypeOf<string[]>()
          expectTypeOf(size.current[1]).toEqualTypeOf<Size[]>()
          expectTypeOf(size.current[0]).parameter(0).toEqualTypeOf<Size>()
        })
      })

      describe('useRadioState', () => {
        function Sizes({ initial }: { initial?: Size }) {
          const [getSizeProps, size] = useRadioState<Size>(initial)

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

          act(() => result.current[2]('L'))

          expect(result.current[0]('L').checked).toBe(true)
          expect(result.current[0]('S').checked).toBe(false)
        })

        it('should be typed by the values of the group', () => {
          const { result: text } = renderHook(() => useRadioState('S'))
          const { result: size } = renderHook(() => useRadioState<Size>('S'))
          const { result: none } = renderHook(() => useRadioState<Size>())

          expectTypeOf(text.current[1]).toEqualTypeOf<string>()
          expectTypeOf(size.current[1]).toEqualTypeOf<Size>()
          expectTypeOf(size.current[0]).parameter(0).toEqualTypeOf<Size>()
          expectTypeOf(none.current[1]).toEqualTypeOf<Size | undefined>()
        })
      })

      describe('usePropState', () => {
        function Plant() {
          const [tabsProps, tab, setTab] = usePropState('value', 'notes')

          return (
            <>
              <Tabs {...tabsProps}>
                <TabList aria-label='Basil'>
                  <Tab value='notes'>Notes</Tab>
                  <Tab value='photos'>Photos</Tab>
                </TabList>
                <TabPanel value='notes'>Likes the sun</TabPanel>
                <TabPanel value='photos'>Twelve of them</TabPanel>
              </Tabs>
              <button
                type='button'
                onClick={() => setTab('notes')}
              >
                Back
              </button>
              <output>
                {tab}
              </output>
            </>
          )
        }

        function getTab(name: string) {
          return screen.getByRole('tab', {
            name
          })
        }

        it('should hold what a component changes', async () => {
          render(
            <Plant/>
          )

          expect(getTab('Notes')).toHaveAttribute('aria-selected', 'true')

          await userEvent.click(getTab('Photos'))

          expect(getTab('Photos')).toHaveAttribute('aria-selected', 'true')
          expect(screen.getByRole('status')).toHaveTextContent('photos')
        })

        it('should change the component by its setter', async () => {
          render(
            <Plant/>
          )
          await userEvent.click(getTab('Photos'))
          await userEvent.click(screen.getByRole('button'))

          expect(getTab('Notes')).toHaveAttribute('aria-selected', 'true')
        })

        it('should name the handler after the value', () => {
          const { result } = renderHook(() => usePropState<Size[], 'chosen'>('chosen', []))

          act(() => result.current[0].onChosenChange(['M']))

          expect(result.current[0].chosen).toEqual(['M'])
          expect(result.current[1]).toEqual(['M'])
        })

        it('should start with what a function gives', () => {
          const { result } = renderHook(() => usePropState('index', () => 2))

          expect(result.current[0].index).toBe(2)
        })

        it('should be typed as the props of a component', () => {
          const { result: page } = renderHook(() => usePropState('index', 0))
          const { result: open } = renderHook(() => usePropState('open', false))
          const { result: size } = renderHook(() => usePropState<Size>('value', 'S'))
          const { result: number } = renderHook(() => usePropState('value', 0))

          expectTypeOf(page.current[0]).toExtend<Pick<CarouselProps, 'index' | 'onIndexChange'>>()
          expectTypeOf(open.current[0]).toExtend<Pick<MenuProps, 'open' | 'onOpenChange'>>()
          expectTypeOf(size.current[0]).toExtend<Pick<TabsProps, 'value' | 'onValueChange'>>()
          expectTypeOf(size.current[1]).toEqualTypeOf<Size>()
          expectTypeOf(number.current[0]).not.toExtend<Pick<TabsProps, 'value' | 'onValueChange'>>()
        })
      })
    })
  })
})
