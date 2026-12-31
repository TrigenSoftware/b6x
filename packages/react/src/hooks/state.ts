import {
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
  useState
} from 'react'

type TextControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export interface TextStateProps {
  value: string
  onChange(event: ChangeEvent<TextControl>): void
}

export interface NumberStateProps {
  /**
   * Any other field tells no number, whatever is typed in it.
   */
  type: 'number'
  value: number | ''
  onChange(event: ChangeEvent<HTMLInputElement>): void
}

export interface CheckboxStateProps {
  checked: boolean
  onChange(event: ChangeEvent<HTMLInputElement>): void
}

export interface CheckboxGroupStateProps<T extends string = string> extends CheckboxStateProps {
  value: T
}

export interface RadioStateProps<T extends string = string> {
  value: T
  checked: boolean
  onChange(): void
}

/**
 * A value and the handler of its change, which is named after it: `open` and `onOpenChange`.
 */
export type PropStateProps<T, K extends string = 'value'> =
  Record<K, T> & Record<`on${Capitalize<K>}Change`, (value: T) => void>

/**
 * The state of a control that holds text: a text input, a text area, a select or a date, "2026-10-31".
 * @param initial - The text it starts with, or a function that gives it.
 * @returns The props of the control, the text and its setter.
 */
export function useTextState(
  initial: string | (() => string)
): [props: TextStateProps, value: string, setValue: Dispatch<SetStateAction<string>>] {
  const [value, setValue] = useState(initial)

  return [
    {
      value,
      onChange(event) {
        setValue(event.currentTarget.value)
      }
    },
    value,
    setValue
  ]
}

/**
 * The state of an input of a number, or of a range. One with no number in it, empty or half typed, is
 * `undefined`.
 * @param initial - The number it starts with, or a function that gives it. Empty without it.
 * @returns The props of the control, the number and its setter.
 */
export function useNumberState(
  initial?: number | (() => number | undefined)
): [props: NumberStateProps, value: number | undefined, setValue: Dispatch<SetStateAction<number | undefined>>] {
  const [value, setValue] = useState(initial)

  return [
    {
      type: 'number',
      value: value ?? '',
      onChange(event) {
        const { valueAsNumber } = event.currentTarget

        // An input with no number in it tells `NaN`
        setValue(Number.isNaN(valueAsNumber) ? undefined : valueAsNumber)
      }
    },
    value,
    setValue
  ]
}

/**
 * The state of a checkbox.
 * @param initial - Whether it starts ticked, or a function that tells it.
 * @returns The props of the control, whether it is ticked and its setter.
 */
export function useCheckboxState(
  initial: boolean | (() => boolean)
): [props: CheckboxStateProps, checked: boolean, setChecked: Dispatch<SetStateAction<boolean>>] {
  const [checked, setChecked] = useState(initial)

  return [
    {
      checked,
      onChange(event) {
        setChecked(event.currentTarget.checked)
      }
    },
    checked,
    setChecked
  ]
}

/**
 * The state of a group of checkboxes: the values that are ticked, in the order they were ticked in, and
 * the props for each of its checkboxes.
 * @param initial - The values ticked at the start, or a function that gives them.
 * @returns A function that gives the props of the checkbox of a value, the ticked values and their setter.
 */
export function useCheckboxGroupState<T extends string = string>(
  initial: NoInfer<T>[] | (() => NoInfer<T>[])
): [getProps: (value: T) => CheckboxGroupStateProps<T>, values: T[], setValues: Dispatch<SetStateAction<T[]>>] {
  const [ticked, setTicked] = useState(initial)

  return [
    value => ({
      value,
      checked: ticked.includes(value),
      onChange(event) {
        const { checked } = event.currentTarget

        setTicked(values => (checked ? [...values, value] : values.filter(another => another !== value)))
      }
    }),
    ticked,
    setTicked
  ]
}

/**
 * The state of a group of radios: one for the whole group, and the props for each of its radios.
 * The `name` that makes them a group is up to the consumer.
 * @param initial - The value chosen at the start, or a function that gives it. None without it.
 * @returns A function that gives the props of the radio of a value, the chosen value and its setter.
 */
export function useRadioState<T extends string = string>(
  initial: NoInfer<T> | (() => NoInfer<T>)
): [getProps: (value: T) => RadioStateProps<T>, value: T, setValue: Dispatch<SetStateAction<T>>]

export function useRadioState<T extends string = string>(
  initial?: NoInfer<T> | (() => NoInfer<T> | undefined)
): [getProps: (value: T) => RadioStateProps<T>, value: T | undefined, setValue: Dispatch<SetStateAction<T | undefined>>]

export function useRadioState(
  initial?: string | (() => string | undefined)
) {
  const [chosen, setChosen] = useState(initial)

  return [
    (value: string) => ({
      value,
      checked: value === chosen,
      onChange() {
        setChosen(value)
      }
    }),
    chosen,
    setChosen
  ]
}

/**
 * The state that a component changes itself and leaves to its owner: `index` of a `Carousel`, `value` of `Tabs`,
 * `open` of a `Menu`, or one of a component of the application, with a handler that is named alike.
 * @param name - The name of the value among the props.
 * @param initial - The value it starts with, or a function that gives it.
 * @returns The value and the handler of its change as props, the value and its setter.
 */
export function usePropState<T, K extends string = 'value'>(
  name: K,
  initial: T | (() => T)
): [props: PropStateProps<T, K>, value: T, setValue: Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState(initial)

  return [
    {
      [name]: value,
      [`on${name.charAt(0).toUpperCase()}${name.slice(1)}Change`]: setValue
    } as PropStateProps<T, K>,
    value,
    setValue
  ]
}
