import {
  type Signalish,
  $get,
  inject,
  provide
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
  fieldset,
  form,
  label
} from 'nanoviews'
import {
  getDescribedBy,
  getHintId,
  getMessageId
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
}

/**
 * The props of a part that renders the control given in `as`: a component that takes `busy`.
 */
type FormAsProps<T extends PolymorphicTarget, P = PropsOf<T>> = {
  as: 'busy' extends keyof P ? T : never
} & Omit<P, 'as'>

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
  context$(provide(FormBusy$, busy))(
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
   */
  id: string
}

/**
 * One control of a form with its `FormLabel`, `FormHint` and `FormMessage`. They find each other by
 * its `id`, in any order and wherever they stand in it.
 */
export const FormField = /* @__PURE__ */ component$(({
  id,
  ...props
}: FormFieldProps, children) => (
  context$(provide(FormField$, {
    id,
    controlId: id
  }))(
    div(props)(
      ...children
    )
  )
))

export interface FormFieldsetProps extends Attributes<'fieldset'> {
  /**
   * The ids of its hint and its message derive from it.
   */
  id: string
}

/**
 * Controls of a form that answer one question, such as a group of radios, under a `<legend>`. Each of
 * them is described by the `FormHint` and the `FormMessage` of the fieldset, since some screen readers
 * leave the description of a group unread.
 */
export const FormFieldset = /* @__PURE__ */ component$(({
  class: className,
  id,
  ...props
}: FormFieldsetProps, children) => (
  context$(provide(FormField$, {
    id
  }))(
    fieldset({
      class: [styles.fieldset, className],
      id,
      ...props
    })(
      ...children
    )
  )
))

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
 * `aria-describedby`.
 */
export const FormControl = /* @__PURE__ */ component$(({
  as,
  id,
  busy,
  'aria-describedby': describedBy,
  ...props
}: AnyControlProps, children: Children) => {
  const formBusy = inject(FormBusy$)
  const field = inject(FormField$)

  return (
    as({
      ...props,
      id: field.controlId ?? id,
      busy: () => $get(formBusy) || $get(busy),
      'aria-describedby': () => getDescribedBy(field.id, $get(describedBy))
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
 * each as its description.
 */
export const FormHint = /* @__PURE__ */ component$((props: FormHintProps, children) => {
  const { id } = inject(FormField$)

  return (
    div({
      ...props,
      id: getHintId(id)
    })(
      ...children
    )
  )
})

export interface FormMessageProps extends Omit<Attributes<'div'>, 'id'> {}

/**
 * What a field or a fieldset has to say of what is in it, such as an error: announced as it comes, and
 * read with the control as its description. Render it without a message too: one that comes into the
 * page together with its words may go unheard. Empty, it takes no place in the layout.
 */
export const FormMessage = /* @__PURE__ */ component$(({
  class: className,
  ...props
}: FormMessageProps, children) => {
  const { id } = inject(FormField$)

  return (
    div({
      class: [styles.message, className],
      'aria-live': 'polite',
      ...props,
      id: getMessageId(id)
    })(
      ...children
    )
  )
})
