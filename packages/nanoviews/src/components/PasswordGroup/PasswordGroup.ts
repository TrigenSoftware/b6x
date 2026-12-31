import {
  type Accessor,
  type Signalish,
  DependencyNotFound,
  $get,
  inject,
  is,
  provide,
  signal,
  when
} from 'nanoviews/store'
import {
  type Child,
  component$,
  context$,
  effect$,
  useId,
  if_
} from 'nanoviews'
import { unlessPrevented } from '@b6x/common'
import {
  hideOnSubmit,
  keepCaret,
  leaveGroup
} from '@b6x/common/components/PasswordGroup'
import styles from '@b6x/common/components/PasswordGroup/PasswordGroup.module.css'
import type { BusyProps } from '../../shared/busy.ts'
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
  $shown: Accessor<boolean | undefined>
  onToggle(): void
  contains(target: EventTarget | null): boolean
}

function PasswordGroup$(): PasswordGroupState {
  throw new DependencyNotFound('PasswordGroup$')
}

export interface PasswordGroupProps extends Omit<InputGroupProps, 'as' | 'end' | 'id' | 'onBlur' | 'onFocusOut' | keyof BusyProps>, BusyProps {
  /**
   * The id of its input, not of the group itself. Left out, it is made.
   */
  id?: string
  disabled?: Signalish<boolean | undefined>
  /**
   * The `PasswordToggle`, which lies over the end of the input.
   */
  toggle: Child
  /**
   * Announced as the toggle shows the password, such as "Your password is visible".
   */
  shownLabel: Signalish<string>
  /**
   * Announced as the toggle hides it, such as "Your password is hidden".
   */
  hiddenLabel: Signalish<string>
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
  onBlur?(event: FocusEvent): void
}

/**
 * A password that its toggle shows and hides: a `PasswordInput` in it, and a `PasswordToggle` in
 * `toggle`. A press of the toggle is announced, as some screen readers do not speak a name that
 * changes. The password hides again as its form is submitted. What is about the group as a whole goes
 * to it, as from a `FormControl` with the group in `as`: it hands `id`, `aria-describedby` and
 * `aria-invalid` to the input, and `busy` and `disabled` to both. The rest, such as the value, goes to
 * the input itself, and so does the binding of a field that a library of forms gives.
 */
export const PasswordGroup = /* @__PURE__ */ component$(({
  class: className,
  ref,
  id,
  busy,
  disabled,
  toggle,
  shownLabel,
  hiddenLabel,
  onBlur,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: PasswordGroupProps, children) => {
  let root: HTMLSpanElement
  const inputId = useId(id)
  // Not `false` until a press hides it: before that there is nothing to announce
  const $shown = signal<boolean>()

  effect$(() => hideOnSubmit(root, () => $shown(undefined)))

  return (
    context$(
      provide(PasswordGroup$, {
        id: inputId,
        busy,
        disabled,
        'aria-describedby': describedBy,
        'aria-invalid': invalid,
        $shown,
        onToggle() {
          keepCaret(root)
          $shown(!$shown())
        },
        contains: target => root.contains(target as Node | null)
      })
    )(
      InputGroup({
        class: [styles.root, className],
        ...props,
        ref: [
          (target) => {
            if (target) {
              root = target
            }
          },
          ref
        ],
        end: toggle,
        onFocusOut(event) {
          if (leaveGroup(event)) {
            onBlur?.(event)
          }
        }
      })(
        ...children,
        VisuallyHidden({
          as: Status
        })(
          when($shown, shownLabel, when(is($shown, false), hiddenLabel))
        )
      )
    )
  )
})

export interface PasswordInputProps extends Omit<TextInputProps, 'id' | 'type' | 'busy' | 'disabled' | 'onBlur' | 'onFocusOut' | 'aria-describedby'> {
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
  onBlur?(event: FocusEvent): void
}

/**
 * The input of a `PasswordGroup`, a `TextInput`. A shown password is plain text to the browser, so it
 * is not checked for spelling, which some browsers do on a server, nor corrected.
 */
export const PasswordInput = /* @__PURE__ */ component$(({
  class: className,
  onBlur,
  'aria-invalid': invalid,
  ...props
}: PasswordInputProps) => {
  const {
    'aria-invalid': groupInvalid,
    $shown,
    onToggle,
    contains,
    ...group
  } = inject(PasswordGroup$)

  return (
    TextInput({
      class: [styles.input, className],
      autoCapitalize: 'none',
      autoCorrect: 'off',
      spellCheck: false,
      ...props,
      ...group,
      type: when($shown, 'text', 'password'),
      onFocusOut(event) {
        if (!contains(event.relatedTarget)) {
          onBlur?.(event)
        }
      },
      'aria-invalid': () => $get(invalid) ?? $get(groupInvalid)
    })
  )
})

export interface PasswordToggleProps extends Omit<ButtonProps, 'as' | 'type' | 'busy' | 'disabled' | 'aria-label' | 'aria-labelledby' | 'aria-pressed' | 'aria-controls'> {
  /**
   * What is on it while the password is hidden, such as "Show" or an icon.
   */
  showText: Child
  /**
   * What is on it while the password is shown, such as "Hide".
   */
  hideText: Child
  /**
   * Its name while the password is hidden, such as "Show password". With the words on it in it, a voice
   * command of them finds it.
   */
  showLabel: Signalish<string>
  /**
   * Its name while the password is shown, such as "Hide password".
   */
  hideLabel: Signalish<string>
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
export const PasswordToggle = /* @__PURE__ */ component$(({
  showText,
  hideText,
  showLabel,
  hideLabel,
  onClick,
  ...props
}: PasswordToggleProps) => {
  const {
    id,
    busy,
    disabled,
    $shown,
    onToggle
  } = inject(PasswordGroup$)

  return (
    Button({
      ...props,
      busy,
      disabled,
      onClick: unlessPrevented(onClick, onToggle),
      'aria-label': when($shown, hideLabel, showLabel),
      'aria-controls': id
    })(
      if_($shown)(
        () => hideText,
        () => showText
      )
    )
  )
})
