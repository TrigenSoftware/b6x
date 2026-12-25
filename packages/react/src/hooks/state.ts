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
 * The state of a control that holds text: a text input, a text area, a select or a date, "2026-10-31".
 * @param initial - The text it starts with, or a function that gives it.
 * @returns The text, its setter and the props of the control.
 */
export function useTextState(
  initial: string | (() => string)
): [value: string, setValue: Dispatch<SetStateAction<string>>, props: TextStateProps] {
  const [value, setValue] = useState(initial)

  return [
    value,
    setValue,
    {
      value,
      onChange(event) {
        setValue(event.currentTarget.value)
      }
    }
  ]
}

/**
 * The state of an input of a number, or of a range. One with no number in it, empty or half typed, is
 * `undefined`.
 * @param initial - The number it starts with, or a function that gives it. Empty without it.
 * @returns The number, its setter and the props of the control.
 */
export function useNumberState(
  initial?: number | (() => number | undefined)
): [value: number | undefined, setValue: Dispatch<SetStateAction<number | undefined>>, props: NumberStateProps] {
  const [value, setValue] = useState(initial)

  return [
    value,
    setValue,
    {
      type: 'number',
      value: value ?? '',
      onChange(event) {
        const { valueAsNumber } = event.currentTarget

        // An input with no number in it tells `NaN`
        setValue(Number.isNaN(valueAsNumber) ? undefined : valueAsNumber)
      }
    }
  ]
}

/**
 * The state of a checkbox.
 * @param initial - Whether it starts ticked, or a function that tells it.
 * @returns Whether it is ticked, its setter and the props of the control.
 */
export function useCheckboxState(
  initial: boolean | (() => boolean)
): [checked: boolean, setChecked: Dispatch<SetStateAction<boolean>>, props: CheckboxStateProps] {
  const [checked, setChecked] = useState(initial)

  return [
    checked,
    setChecked,
    {
      checked,
      onChange(event) {
        setChecked(event.currentTarget.checked)
      }
    }
  ]
}

/**
 * The state of a group of checkboxes: the values that are ticked, in the order they were ticked in, and
 * the props for each of its checkboxes.
 * @param initial - The values ticked at the start, or a function that gives them.
 * @returns The ticked values, their setter and a function that gives the props of the checkbox of a value.
 */
export function useCheckboxGroupState<T extends string = string>(
  initial: NoInfer<T>[] | (() => NoInfer<T>[])
): [values: T[], setValues: Dispatch<SetStateAction<T[]>>, getProps: (value: T) => CheckboxGroupStateProps<T>] {
  const [ticked, setTicked] = useState(initial)

  return [
    ticked,
    setTicked,
    value => ({
      value,
      checked: ticked.includes(value),
      onChange(event) {
        const { checked } = event.currentTarget

        setTicked(values => (checked ? [...values, value] : values.filter(another => another !== value)))
      }
    })
  ]
}

/**
 * The state of a group of radios: one for the whole group, and the props for each of its radios.
 * The `name` that makes them a group is up to the consumer.
 * @param initial - The value chosen at the start, or a function that gives it. None without it.
 * @returns The chosen value, its setter and a function that gives the props of the radio of a value.
 */
export function useRadioState<T extends string = string>(
  initial: NoInfer<T> | (() => NoInfer<T>)
): [value: T, setValue: Dispatch<SetStateAction<T>>, getProps: (value: T) => RadioStateProps<T>]

export function useRadioState<T extends string = string>(
  initial?: NoInfer<T> | (() => NoInfer<T> | undefined)
): [value: T | undefined, setValue: Dispatch<SetStateAction<T | undefined>>, getProps: (value: T) => RadioStateProps<T>]

export function useRadioState(
  initial?: string | (() => string | undefined)
) {
  const [chosen, setChosen] = useState(initial)

  return [
    chosen,
    setChosen,
    (value: string) => ({
      value,
      checked: value === chosen,
      onChange() {
        setChosen(value)
      }
    })
  ]
}
