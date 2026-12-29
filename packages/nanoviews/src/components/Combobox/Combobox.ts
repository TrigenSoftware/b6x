import {
  type Signalish,
  type WritableSignal,
  $get,
  inject,
  provide,
  signal
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  context$,
  div,
  effect$,
  fragment,
  polymorphic$,
  useId
} from 'nanoviews'
import {
  type ComboboxStart,
  pressCombobox,
  pressComboboxKey,
  watchOptions
} from '@b6x/common/components/Combobox'
import styles from '@b6x/common/components/Combobox/Combobox.module.css'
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
  autoHighlight: Signalish<boolean | undefined>
  $input: WritableSignal<HTMLInputElement | null>
  $popover: WritableSignal<HTMLDivElement | null>
  /**
   * The option to start on, while it is open, or is to open once there is something to show.
   */
  $start: WritableSignal<ComboboxStart | undefined>
}

function Combobox$(autoHighlight?: Signalish<boolean | undefined>): ComboboxState {
  return {
    id: useId(),
    autoHighlight,
    $input: signal<HTMLInputElement | null>(null),
    $popover: signal<HTMLDivElement | null>(null),
    $start: signal<ComboboxStart>()
  }
}

export interface ComboboxProps {
  /**
   * Whether the first option is highlighted by itself, so that Enter takes it: for a field whose value
   * comes from the list alone.
   */
  autoHighlight?: Signalish<boolean | undefined>
}

/**
 * A field that suggests as a person types: a `ComboboxInput`, and a `ComboboxPopover` with a
 * `ComboboxList` of `ComboboxOption`s, there while there is something to show. It renders nothing of its
 * own. Typing, a press on the field and the arrows open the list, and focus by itself does not. A button of
 * the application's opens it by `click()` of the field, which takes focus then with the on-screen keyboard
 * down. The arrows go through the options while focus stays in the field, and the one they are at is
 * `aria-selected`.
 */
export const Combobox = /* @__PURE__ */ component$(({ autoHighlight }: ComboboxProps, children) => (
  context$(
    provide(Combobox$, Combobox$(autoHighlight))
  )(
    fragment(...children)
  )
))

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
export const ComboboxInput = /* @__PURE__ */ component$(({
  ref,
  onInput,
  onClick,
  onKeyDown,
  onBlur,
  ...props
}: ComboboxInputProps) => {
  const {
    id,
    autoHighlight,
    $input,
    $popover,
    $start
  } = inject(Combobox$)

  return (
    TextInput({
      autoComplete: 'off',
      autoCorrect: 'off',
      spellCheck: false,
      ...props,
      ref: [$input, ref],
      role: 'combobox',
      onInput(event) {
        onInput?.(event)
        // Typing forgets the option that an arrow has asked for before it
        $start('none')
      },
      onClick(event) {
        onClick?.(event)

        if (pressCombobox(event)) {
          $start('none')
        }
      },
      onKeyDown(event) {
        onKeyDown?.(event)
        pressComboboxKey(event, $get(autoHighlight), $start)
      },
      onBlur(event) {
        onBlur?.(event)

        // What comes for it once focus has gone is not shown
        if (!$popover()) {
          $start(undefined)
        }
      },
      'aria-autocomplete': 'list',
      // Until there are options to show: they come and go without a word of the field
      'aria-expanded': false,
      'aria-controls': id
    })
  )
})

export type ComboboxPopoverProps = Omit<PopoverProps, 'open' | 'anchor' | 'tabIndex' | 'onCancel'>

/**
 * What a `Combobox` opens at its field, a `Popover`: a `ComboboxList`, and words round it, such as a
 * `Status`. Rendered only while there is something to show. Escape, a press outside and focus that goes
 * elsewhere close it. It stands under the field, or over it for more than twice the room, and
 * `--comboboxSizeRoom` is how high that room is, for the `max-block-size` of the application.
 */
export const ComboboxPopover = /* @__PURE__ */ component$(({
  class: className,
  ref,
  ...props
}: ComboboxPopoverProps, children) => {
  const {
    autoHighlight,
    $input,
    $popover,
    $start
  } = inject(Combobox$)
  const onClose = () => $start(undefined)

  effect$(() => {
    const start = $start()

    if (start) {
      return watchOptions($popover()!, $input()!, start, $get(autoHighlight), onClose)
    }
  })

  return (
    Popover({
      class: [styles.popover, className],
      ...props,
      ref: [$popover, ref],
      open: () => Boolean($start()),
      anchor: $input,
      onCancel: onClose
    })(
      ...children
    )
  )
})

export type ComboboxListProps = Omit<Attributes<'div'>, 'id' | 'role' | 'tabIndex'>

/**
 * The options of a `Combobox`, with a name in `aria-label`. A group in it is an element with
 * `role='group'` and a name. While its options are those of the former text, it is `aria-busy`.
 */
export const ComboboxList = /* @__PURE__ */ component$(({
  class: className,
  ...props
}: ComboboxListProps, children) => {
  const { id } = inject(Combobox$)

  return (
    div({
      class: [styles.list, className],
      ...props,
      id,
      role: 'listbox',
      tabIndex: -1
    })(
      ...children
    )
  )
})

interface BaseComboboxOptionProps {
  /**
   * The field points at it by that. Left out, it is made.
   */
  id?: string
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

export type ComboboxOptionProps = BaseComboboxOptionProps & Omit<ButtonProps, keyof BaseComboboxOptionProps>

/**
 * An option of a `ComboboxList`: a `Button`, or with `as` a link. Its press is the choice, which closes
 * the list, unless its `onClick` prevents that, as where a few may be chosen. The arrows pass over a
 * disabled one.
 */
export const ComboboxOption = /* @__PURE__ */ polymorphic$(({
  class: className,
  id,
  onClick,
  ...props
}: ComboboxOptionProps, children) => {
  const { $start } = inject(Combobox$)

  return (
    Button({
      class: [styles.option, className],
      ...props,
      id: useId(id),
      role: 'option',
      tabIndex: -1,
      onClick(event) {
        onClick?.(event)

        if (!event.defaultPrevented) {
          $start(undefined)
        }
      },
      'aria-selected': false
    })(
      ...children
    )
  )
})
