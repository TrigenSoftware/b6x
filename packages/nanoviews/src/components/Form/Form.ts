import {
  type Accessor,
  type Signalish,
  $get,
  inject,
  provide,
  signal
} from 'nanoviews/store'
import {
  type Attributes,
  type Children,
  type ComponentInstance,
  type PolymorphicTarget,
  type PropsOf,
  component$,
  context$,
  div,
  effect$,
  fieldset,
  form,
  fragment,
  label,
  useId,
  if_,
  swap_
} from 'nanoviews'
import {
  keepFocus,
  unlessPrevented
} from '@b6x/common'
import {
  getDescribedBy,
  getHintId,
  getMessageId,
  holdResult,
  showRefusal,
  watchResult
} from '@b6x/common/components/Form'
import styles from '@b6x/common/components/Form/Form.module.css'
import { onBusy } from '../../shared/busy.ts'

interface FormFieldState {
  /**
   * What the ids of the hint and of the message derive from.
   */
  id?: string
  /**
   * The id of the control. A fieldset has many, so it gives none.
   */
  controlId?: string
  /**
   * The ids of what describes the fieldset it is in, and so its controls too.
   */
  describedBy?: string
  invalid?: Signalish<boolean | undefined>
}

/**
 * The props of a part that renders the control given in `as`: a component that takes `busy`. What refuses
 * any other stands beside `as`, not in it: there TypeScript would come to a polymorphic one, such as
 * `Button`, too late for the handlers next to it to know their event.
 */
type FormAsProps<T extends PolymorphicTarget, P = PropsOf<T>> = {
  as: T
} & Omit<P, 'as'> & ('busy' extends keyof P ? unknown : {
  as: never
})

interface AnyControlProps extends Omit<Attributes<'input'>, 'aria-describedby'> {
  busy?: Signalish<boolean | undefined>
  'aria-describedby'?: Signalish<string | undefined>
  as(props: object): ComponentInstance
}

function FormBusy$(): Signalish<boolean | undefined> {
  return undefined
}

function FormField$(): FormFieldState {
  return {}
}

/**
 * The state of a field or a fieldset, which adds to that of the fieldset round it.
 * @param id - Its id, made when it has none.
 * @param invalid - Its own word on whether it is invalid.
 * @returns The state for its parts.
 */
function useFieldState(id: string | undefined, invalid: Signalish<boolean | undefined>): FormFieldState {
  const outer = inject(FormField$)

  return {
    id: useId(id),
    describedBy: getDescribedBy(outer.id, outer.describedBy),
    invalid: () => $get(invalid) ?? $get(outer.invalid)
  }
}

export interface FormProps extends Attributes<'form'> {
  /**
   * Its submit is in flight: every `FormControl` and `FormButton` in it is busy too.
   */
  busy?: Signalish<boolean | undefined>
}

/**
 * A form. While `busy` it refuses another submit, and so do its parts whatever would change what is
 * being sent. A button that stays live, such as Cancel, is a plain `Button`.
 */
export const Form = /* @__PURE__ */ component$(({
  busy,
  onSubmitCapture,
  ...props
}: FormProps, children) => (
  context$(
    provide(FormBusy$, busy)
  )(
    form({
      ...props,
      onSubmitCapture: onBusy(busy, onSubmitCapture)
    })(
      ...children
    )
  )
))

export interface FormFieldProps extends Attributes<'div'> {
  /**
   * The id of its control, not of the field itself. Those of its hint and its message derive from it.
   * Left out, it is made.
   */
  id?: string
  /**
   * What is in it is wrong, and its `FormMessage` says why: its control is `aria-invalid`. Say `false`
   * while nothing is: left to itself, Chrome tells a screen reader that an empty `required` select,
   * checkbox or radio is invalid before anyone has touched it. Without either it is as the fieldset
   * round it.
   */
  invalid?: Signalish<boolean | undefined>
}

/**
 * One control of a form with its `FormLabel`, `FormHint` and `FormMessage`. They find each other by
 * its `id`, in any order and wherever they stand in it.
 */
export const FormField = /* @__PURE__ */ component$(({
  id,
  invalid,
  ...props
}: FormFieldProps, children) => {
  const state = useFieldState(id, invalid)

  return (
    context$(
      provide(FormField$, {
        ...state,
        controlId: state.id
      })
    )(
      div(props)(
        ...children
      )
    )
  )
})

export interface FormFieldsetProps extends Attributes<'fieldset'> {
  /**
   * The ids of its hint and its message derive from it. Left out, it is made.
   */
  id?: string
  /**
   * The answer is wrong, and its `FormMessage` says why: each of its controls is `aria-invalid`. Say
   * `false` while it is not, as in a `FormField`.
   */
  invalid?: Signalish<boolean | undefined>
}

/**
 * Controls of a form that answer one question, such as a group of radios, under a `<legend>`. Each of
 * them is described by the `FormHint` and the `FormMessage` of the fieldset, since some screen readers
 * leave the description of a group unread. One in a `FormField` of its own is described by the field
 * first, and then by the fieldset.
 */
export const FormFieldset = /* @__PURE__ */ component$(({
  class: className,
  id,
  invalid,
  ...props
}: FormFieldsetProps, children) => {
  const state = useFieldState(id, invalid)

  return (
    context$(
      provide(FormField$, state)
    )(
      fieldset({
        class: [styles.fieldset, className],
        id: state.id,
        ...props
      })(
        ...children
      )
    )
  )
})

export interface FormLabelProps extends Omit<Attributes<'label'>, 'for'> {}

/**
 * The label of the control of its `FormField`. While the form is busy it refuses a press, which on an
 * iPhone would open the list of a busy select.
 */
export const FormLabel = /* @__PURE__ */ component$(({
  onMouseDownCapture,
  onClickCapture,
  ...props
}: FormLabelProps, children) => {
  const busy = inject(FormBusy$)
  const { controlId } = inject(FormField$)

  return (
    label({
      ...props,
      for: controlId,
      onMouseDownCapture: onBusy(busy, onMouseDownCapture),
      onClickCapture: onBusy(busy, onClickCapture)
    })(
      ...children
    )
  )
})

export type FormControlProps<T extends PolymorphicTarget> = FormAsProps<T>

/**
 * A control of a form, the one given in `as`. It is busy while the form is, or by its own `busy`. In
 * a `FormField` it takes the id that the label points at, and there it is the only one. In a field
 * and in a `FormFieldset` it is described by the hint and the message, and then by its own
 * `aria-describedby`. It is invalid while they are, unless its own `aria-invalid` says otherwise, such
 * as that of a choice which the message of the fieldset is not about.
 */
export const FormControl = /* @__PURE__ */ component$(({
  as,
  id,
  busy,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: AnyControlProps, children: Children) => {
  const formBusy = inject(FormBusy$)
  const field = inject(FormField$)

  return (
    as({
      ...props,
      id: field.controlId ?? id,
      busy: () => $get(formBusy) || $get(busy),
      'aria-describedby': () => getDescribedBy(field.id, field.describedBy, $get(describedBy)),
      'aria-invalid': () => $get(invalid) ?? $get(field.invalid)
    })(
      ...children
    )
  )
}) as <T extends PolymorphicTarget>(props: FormControlProps<T>) => ReturnType<T>

export type FormButtonProps<T extends PolymorphicTarget> = FormAsProps<T>

/**
 * A button of a form, the one given in `as`, that must not be pressed while the form is busy: the one
 * that submits it, or one that changes a field, such as Clear in an `InputGroup`.
 */
export const FormButton = /* @__PURE__ */ component$(({
  as,
  busy,
  ...props
}: AnyControlProps, children: Children) => {
  const formBusy = inject(FormBusy$)

  return (
    as({
      ...props,
      busy: () => $get(formBusy) || $get(busy)
    })(
      ...children
    )
  )
}) as <T extends PolymorphicTarget>(props: FormButtonProps<T>) => ReturnType<T>

export interface FormHintProps extends Omit<Attributes<'div'>, 'id'> {}

/**
 * What to know before filling in the control of its field, or the controls of its fieldset: read with
 * each as its description. A press on a button in it leaves focus in the control, as in a `FormMessage`.
 */
export const FormHint = /* @__PURE__ */ component$(({
  onMouseDown,
  ...props
}: FormHintProps, children) => {
  const { id } = inject(FormField$)

  return (
    div({
      ...props,
      id: getHintId(id),
      onMouseDown: unlessPrevented(onMouseDown, keepFocus)
    })(
      ...children
    )
  )
})

export interface FormMessageProps extends Omit<Attributes<'div'>, 'id'> {}

/**
 * What a field or a fieldset has to say of what is in it, such as an error: announced as it comes, and
 * read with the control as its description. Render it without a message too: one that comes into the
 * page together with its words may go unheard. Empty, it takes no place in the layout. A press on a
 * button in it leaves focus in the control: checked as if the person had left it, the control would have
 * an error, which may take the button away before the press has ended.
 */
export const FormMessage = /* @__PURE__ */ component$(({
  class: className,
  onMouseDown,
  ...props
}: FormMessageProps, children) => {
  const { id } = inject(FormField$)

  return (
    div({
      class: [styles.message, className],
      'aria-live': 'polite',
      ...props,
      id: getMessageId(id),
      onMouseDown: unlessPrevented(onMouseDown, keepFocus)
    })(
      ...children
    )
  )
})

export interface FormRefusalProps extends Omit<Attributes<'div'>, 'role' | 'inert'> {
  /**
   * What has been refused, such as the files that a field has not taken. A new object is a new refusal: it is
   * brought into view and announced again, in the same words too.
   */
  of: Accessor<object>
}

/**
 * Why a field has not taken what it was given, such as a file that is too large. It stands in the `FormMessage` of
 * the field or the fieldset, or in a live region of a control that says it itself, is brought into view as it comes,
 * and is announced each time. The field keeps what it held, so it is not `invalid` by that. It holds words, or a card
 * of them, and nothing that takes focus: they are drawn anew as they are announced, a moment after they are seen, and
 * it is `inert` until then.
 */
export const FormRefusal = /* @__PURE__ */ component$(({
  ref,
  of: $of,
  ...props
}: FormRefusalProps, children) => {
  const $said = signal<object>()
  let refusal: HTMLDivElement

  effect$(() => {
    const refused = $of()

    return showRefusal(refusal, () => $said(() => refused))
  })

  return (
    div({
      ...props,
      // By an object of its own a screen reader would hear new words twice: from that and from the live region
      role: 'none',
      inert: () => $said() !== $of(),
      ref: [
        (target) => {
          if (target) {
            refusal = target
          }
        },
        ref
      ]
    })(
      swap_($said, () => fragment(...children))
    )
  )
})

export interface FormResultProps extends Attributes<'div'> {}

/**
 * What has come of a submit and no single field speaks for, such as "Saved" or "Wrong email or password". It
 * stands under the buttons, is announced as it comes, and is brought into view. Render it without words too,
 * as a `FormMessage`. While the form is busy it shows nothing: what it says is of the submit before, and when
 * the next one comes to the same, the same words are announced again. For that it stays empty for a moment after
 * a submit, however soon the answer has come.
 */
export const FormResult = /* @__PURE__ */ component$(({
  class: className,
  ref,
  ...props
}: FormResultProps, children) => {
  const busy = inject(FormBusy$)
  const $held = signal(false)
  let result: HTMLDivElement

  effect$(() => watchResult(result))

  effect$(() => {
    if ($get(busy)) {
      holdResult($held)
    }
  })

  return (
    div({
      class: [styles.result, className],
      'aria-live': 'polite',
      ...props,
      ref: [
        (target) => {
          if (target) {
            result = target
          }
        },
        ref
      ]
    })(
      if_(() => !$get(busy) && !$held())(
        () => fragment(...children)
      )
    )
  )
})
