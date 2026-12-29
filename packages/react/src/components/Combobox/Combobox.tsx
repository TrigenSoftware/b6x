import {
  type JSX,
  type ComponentPropsWithRef,
  type Dispatch,
  type ElementType,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  type SetStateAction,
  createContext,
  use,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import {
  type ComboboxStart,
  pressCombobox,
  pressComboboxKey,
  watchOptions
} from '@b6x/common/components/Combobox'
import clsx from 'clsx'
import styles from '@b6x/common/components/Combobox/Combobox.module.css'
import { useId } from '../../hooks/index.ts'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import {
  type PopoverProps,
  Popover
} from '../Popover/index.ts'
import {
  type TextInputProps,
  TextInput
} from '../TextInput/index.ts'

interface ComboboxState {
  /**
   * The id of its list.
   */
  id: string
  autoHighlight: boolean | undefined
  inputRef: RefObject<HTMLInputElement | null>
  popoverRef: RefObject<HTMLDivElement | null>
  /**
   * The option to start on, while it is open, or is to open once there is something to show.
   */
  start: ComboboxStart | undefined
  setStart: Dispatch<SetStateAction<ComboboxStart | undefined>>
}

const ComboboxContext = /* @__PURE__ */ createContext<ComboboxState | null>(null)

export interface ComboboxProps {
  /**
   * Whether the first option is highlighted by itself, so that Enter takes it: for a field whose value
   * comes from the list alone.
   */
  autoHighlight?: boolean
  /**
   * A `ComboboxInput`, and a `ComboboxPopover` while there is something to show.
   */
  children: ReactNode
}

/**
 * A field that suggests as a person types: a `ComboboxInput`, and a `ComboboxPopover` with a
 * `ComboboxList` of `ComboboxOption`s. It renders nothing of its own. Typing, a press on the field and
 * the arrows open the list, and focus by itself does not. A button of the application's opens it by
 * `click()` of the field, which takes focus then with the on-screen keyboard down. The arrows go through the
 * options while focus stays in the field, and the one they are at is `aria-selected`.
 */
export function Combobox({
  autoHighlight,
  children
}: ComboboxProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState<ComboboxStart>()

  return (
    <ComboboxContext
      value={{
        id,
        autoHighlight,
        inputRef,
        popoverRef,
        start,
        setStart
      }}
    >
      {children}
    </ComboboxContext>
  )
}

export interface ComboboxInputProps extends Omit<TextInputProps, 'role' | 'list'> {
  'aria-autocomplete'?: never
  'aria-expanded'?: never
  'aria-controls'?: never
  'aria-activedescendant'?: never
}

/**
 * The field of a `Combobox`, a `TextInput`. Enter takes the option that is highlighted, and with none it
 * sends the form. The browser suggests nothing of its own in it, and does not check its spelling.
 */
export function ComboboxInput({
  ref,
  onInput,
  onClick,
  onKeyDown,
  onBlur,
  ...props
}: ComboboxInputProps) {
  const {
    id,
    autoHighlight,
    inputRef,
    popoverRef,
    setStart
  } = use(ComboboxContext)!

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => inputRef.current!, [inputRef])

  return (
    <TextInput
      autoComplete='off'
      autoCorrect='off'
      spellCheck={false}
      {...props}
      ref={inputRef}
      role='combobox'
      onInput={(event) => {
        onInput?.(event)
        // Typing forgets the option that an arrow has asked for before it
        setStart('none')
      }}
      onClick={(event) => {
        onClick?.(event)

        if (pressCombobox(event)) {
          setStart('none')
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        pressComboboxKey(event, autoHighlight, setStart)
      }}
      onBlur={(event) => {
        onBlur?.(event)

        // What comes for it once focus has gone is not shown
        if (!popoverRef.current) {
          setStart(undefined)
        }
      }}
      aria-autocomplete='list'
      // Until there are options to show: they come and go without a render of the field
      aria-expanded={false}
      aria-controls={id}
    />
  )
}

export type ComboboxPopoverProps = Omit<PopoverProps, 'open' | 'anchor' | 'tabIndex' | 'onCancel'>

/**
 * What a `Combobox` opens at its field, a `Popover`: a `ComboboxList`, and words round it, such as a
 * `Status`. Rendered only while there is something to show. Escape, a press outside and focus that goes
 * elsewhere close it. It stands under the field, or over it for more than twice the room, and
 * `--comboboxSizeRoom` is how high that room is, for the `max-block-size` of the application.
 */
export function ComboboxPopover({
  ref,
  className,
  children,
  ...props
}: ComboboxPopoverProps) {
  const {
    autoHighlight,
    inputRef,
    popoverRef,
    start,
    setStart
  } = use(ComboboxContext)!

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => popoverRef.current!, [popoverRef])

  useLayoutEffect(() => {
    if (start) {
      return watchOptions(
        popoverRef.current!,
        inputRef.current!,
        start,
        autoHighlight,
        () => setStart(undefined)
      )
    }
  }, [
    autoHighlight,
    inputRef,
    popoverRef,
    start,
    setStart
  ])

  return (
    <Popover
      className={clsx(styles.popover, className)}
      {...props}
      ref={popoverRef}
      open={Boolean(start)}
      anchor={inputRef}
      onCancel={() => setStart(undefined)}
    >
      {children}
    </Popover>
  )
}

export type ComboboxListProps = Omit<ComponentPropsWithRef<'div'>, 'id' | 'role' | 'tabIndex'>

/**
 * The options of a `Combobox`, with a name in `aria-label`. A group in it is an element with
 * `role='group'` and a name. While its options are those of the former text, it is `aria-busy`.
 */
export function ComboboxList({
  className,
  children,
  ...props
}: ComboboxListProps) {
  const { id } = use(ComboboxContext)!

  return (
    <div
      className={clsx(styles.list, className)}
      {...props}
      id={id}
      role='listbox'
      tabIndex={-1}
    >
      {children}
    </div>
  )
}

interface BaseComboboxOptionProps {
  role?: never
  /**
   * Focus stays in the field.
   */
  tabIndex?: never
  /**
   * Set while it is highlighted, for its look.
   */
  'aria-selected'?: never
}

export type ComboboxOptionProps<T extends ElementType = 'button'> = BaseComboboxOptionProps & {
  as?: T
} & Omit<ButtonProps<T>, keyof BaseComboboxOptionProps | 'as'>

/**
 * An option of a `ComboboxList`: a `Button`, or with `as` a link. Its press is the choice, which closes
 * the list, unless its `onClick` prevents that, as where a few may be chosen. The arrows pass over a
 * disabled one.
 */
export function ComboboxOption<T extends ElementType = 'button'>(props: ComboboxOptionProps<T>): JSX.Element

export function ComboboxOption({
  className,
  id,
  onClick,
  children,
  ...props
}: ComboboxOptionProps) {
  const { setStart } = use(ComboboxContext)!

  return (
    <Button
      className={clsx(styles.option, className)}
      {...props}
      id={useId(id)}
      role='option'
      tabIndex={-1}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)

        if (!event.defaultPrevented) {
          setStart(undefined)
        }
      }}
      aria-selected={false}
    >
      {children}
    </Button>
  )
}
