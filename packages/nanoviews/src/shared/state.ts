import {
  type Signalish,
  isAccessor,
  isWritable
} from 'nanoviews/store'

/**
 * Makes what sets a state in the hands of an owner as a person changes it. It writes to the state itself where that
 * is a signal, as an input does to one in `value`, and calls the handler, which a state that is only read needs,
 * such as a parameter of the address. The signal is first, so the handler finds the new value in it.
 * @param state - The state.
 * @param onChange - The handler of the owner.
 * @returns The setter.
 */
/* @__NO_SIDE_EFFECTS__ */
export function setterOf<T>(
  state: Signalish<T>,
  onChange: ((value: T) => void) | undefined
): (value: T) => void {
  const set = isAccessor(state) && isWritable(state)
    ? state
    : undefined

  return (value) => {
    set?.(value)
    onChange?.(value)
  }
}
