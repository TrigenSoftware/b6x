import {
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
  createContext,
  use,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react'
import {
  hideOnSubmit,
  keepCaret,
  leaveGroup
} from '@b6x/common/components/PasswordGroup'
import clsx from 'clsx'
import styles from '@b6x/common/components/PasswordGroup/PasswordGroup.module.css'
import type { BusyProps } from '../../shared/busy.ts'
import { useId } from '../../hooks/index.ts'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import {
  type InputGroupProps,
  InputGroup
} from '../InputGroup/index.ts'
import { Status } from '../Status/index.ts'
import {
  type TextInputProps,
  TextInput
} from '../TextInput/index.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.ts'

interface PasswordGroupState extends Pick<PasswordGroupProps, 'id' | 'busy' | 'disabled' | 'aria-describedby' | 'aria-invalid'> {
  shown?: boolean
  onToggle?(): void
  contains?(target: EventTarget | null): boolean
}

const PasswordGroupContext = /* @__PURE__ */ createContext<PasswordGroupState>({})

export interface PasswordGroupProps extends Omit<InputGroupProps, 'as' | 'end' | keyof BusyProps>, BusyProps {
  /**
   * The id of its input, not of the group itself. Left out, it is made.
   */
  id?: string
  disabled?: boolean
  /**
   * The `PasswordToggle`, which lies over the end of the input.
   */
  toggle: ReactNode
  /**
   * Announced as the toggle shows the password, such as "Your password is visible".
   */
  shownLabel: string
  /**
   * Announced as the toggle hides it, such as "Your password is hidden".
   */
  hiddenLabel: string
  /**
   * That of the input: here the password would stand in the page as plain text.
   */
  value?: never
  /**
   * That of the input.
   */
  name?: never
  /**
   * Focus has left the group: from its input to its toggle it stays in it. The event is that of the input.
   */
  onBlur?(event: FocusEvent<HTMLSpanElement>): void
}

/**
 * A password that its toggle shows and hides: a `PasswordInput` in it, and a `PasswordToggle` in
 * `toggle`. A press of the toggle is announced, as some screen readers do not speak a name that
 * changes. The password hides again as its form is submitted. What is about the group as a whole goes
 * to it, as from a `FormControl` with the group in `as`: it hands `id`, `aria-describedby` and
 * `aria-invalid` to the input, and `busy` and `disabled` to both. The rest, such as the value, goes to
 * the input itself, and so does the binding of a field that a library of forms gives.
 */
export function PasswordGroup({
  ref,
  className,
  id,
  busy,
  disabled,
  toggle,
  shownLabel,
  hiddenLabel,
  onBlur,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  children,
  ...props
}: PasswordGroupProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const inputId = useId(id)
  // Not `false` until a press hides it: before that there is nothing to announce
  const [shown, setShown] = useState<boolean>()

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  useEffect(() => hideOnSubmit(rootRef.current!, () => setShown(undefined)), [])

  return (
    <PasswordGroupContext
      value={{
        id: inputId,
        busy,
        disabled,
        'aria-describedby': describedBy,
        'aria-invalid': invalid,
        shown,
        onToggle() {
          keepCaret(rootRef.current!)
          setShown(!shown)
        },
        contains: target => rootRef.current!.contains(target as Node | null)
      }}
    >
      <InputGroup
        className={clsx(styles.root, className)}
        {...props}
        ref={rootRef}
        end={toggle}
        onBlur={(event) => {
          if (leaveGroup(event)) {
            onBlur?.(event)
          }
        }}
      >
        {children}
        <VisuallyHidden as={Status}>
          {shown ? shownLabel : shown === false && hiddenLabel}
        </VisuallyHidden>
      </InputGroup>
    </PasswordGroupContext>
  )
}

export interface PasswordInputProps extends Omit<TextInputProps, 'id' | 'type' | 'busy' | 'disabled' | 'aria-describedby'> {
  /**
   * The group's, which hands it on.
   */
  'aria-describedby'?: never
  /**
   * Says otherwise than the group, whose own the input takes without it.
   */
  'aria-invalid'?: TextInputProps['aria-invalid']
  /**
   * Focus has left the group, from its toggle too: from the input to the toggle it stays in it.
   */
  onBlur?(event: FocusEvent<HTMLInputElement>): void
}

/**
 * The input of a `PasswordGroup`, a `TextInput`. A shown password is plain text to the browser, so it
 * is not checked for spelling, which some browsers do on a server, nor corrected.
 */
export function PasswordInput({
  className,
  onBlur,
  'aria-invalid': invalid,
  ...props
}: PasswordInputProps) {
  const {
    'aria-invalid': groupInvalid,
    shown,
    onToggle,
    contains,
    ...group
  } = use(PasswordGroupContext)

  return (
    <TextInput
      className={clsx(styles.input, className)}
      autoCapitalize='none'
      autoCorrect='off'
      spellCheck={false}
      {...props}
      {...group}
      type={shown ? 'text' : 'password'}
      onBlur={(event) => {
        if (!contains?.(event.relatedTarget)) {
          onBlur?.(event)
        }
      }}
      aria-invalid={invalid ?? groupInvalid}
    />
  )
}

export interface PasswordToggleProps extends Omit<ButtonProps, 'as' | 'type' | 'busy' | 'disabled' | 'children' | 'aria-label' | 'aria-labelledby' | 'aria-pressed' | 'aria-controls'> {
  /**
   * What is on it while the password is hidden, such as "Show" or an icon.
   */
  showText: ReactNode
  /**
   * What is on it while the password is shown, such as "Hide".
   */
  hideText: ReactNode
  /**
   * Its name while the password is hidden, such as "Show password". With the words on it in it, a voice
   * command of them finds it.
   */
  showLabel: string
  /**
   * Its name while the password is shown, such as "Hide password".
   */
  hideLabel: string
  /**
   * Its name is `showLabel` or `hideLabel`.
   */
  'aria-label'?: never
  'aria-labelledby'?: never
  /**
   * Its name says what it does next: "Hide password, pressed" would say the opposite.
   */
  'aria-pressed'?: never
  'aria-controls'?: never
}

/**
 * The button of a `PasswordGroup` that shows and hides the password, a `Button`. A press of it leaves
 * focus in the input, and a phone keeps its keyboard.
 */
export function PasswordToggle({
  showText,
  hideText,
  showLabel,
  hideLabel,
  onClick,
  ...props
}: PasswordToggleProps) {
  const {
    id,
    busy,
    disabled,
    shown,
    onToggle
  } = use(PasswordGroupContext)

  return (
    <Button
      {...props}
      busy={busy}
      disabled={disabled}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)

        if (!event.defaultPrevented) {
          onToggle?.()
        }
      }}
      aria-label={shown ? hideLabel : showLabel}
      aria-controls={id}
    >
      {shown ? hideText : showText}
    </Button>
  )
}
