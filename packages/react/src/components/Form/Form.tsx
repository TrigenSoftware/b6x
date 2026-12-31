import {
  type JSX,
  type ComponentPropsWithRef,
  type ElementType,
  Fragment,
  createContext,
  use,
  useEffect,
  useLayoutEffect,
  useState
} from 'react'
import clsx from 'clsx'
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
import {
  useHydrated,
  useId
} from '../../hooks/index.ts'
import { onBusy } from '../../shared/busy.ts'
import { useSharedRef } from '../../shared/hooks.ts'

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
  invalid?: boolean
}

/**
 * The props of a part that renders the control given in `as`: a component that takes `busy`. The
 * props of a polymorphic one are known once its element is, `Button<'button'>`, or when the last of
 * its overloads is not generic, as that of `Button` here.
 */
type FormAsProps<T extends ElementType, P = ComponentPropsWithRef<T>> = {
  as: string extends keyof P ? never : 'busy' extends keyof P ? T : never
} & Omit<P, 'as'>

interface AnyControlProps extends Omit<ComponentPropsWithRef<'input'>, 'ref'> {
  as: ElementType
  busy?: boolean
}

const FormBusyContext = /* @__PURE__ */ createContext<boolean | undefined>(undefined)
const FormFieldContext = /* @__PURE__ */ createContext<FormFieldState>({})

/**
 * The state of a field or a fieldset, which adds to that of the fieldset round it.
 * @param id - Its id, made when it has none.
 * @param invalid - Its own word on whether it is invalid.
 * @returns The state for its parts.
 */
function useFieldState(id: string | undefined, invalid: boolean | undefined): FormFieldState {
  const outer = use(FormFieldContext)

  return {
    id: useId(id),
    describedBy: getDescribedBy(outer.id, outer.describedBy),
    invalid: invalid ?? outer.invalid
  }
}

export interface FormProps extends ComponentPropsWithRef<'form'> {
  /**
   * Its submit is in flight: every `FormControl` and `FormButton` in it is busy too.
   */
  busy?: boolean
}

/**
 * A form. While `busy` it refuses another submit, and so do its parts whatever would change what is
 * being sent. A button that stays live, such as Cancel, is a plain `Button`.
 *
 * One that the server has rendered is `inert` until the page hydrates: nothing takes its submit before that,
 * and the browser would send it itself, with its fields in the address, a password among them. One with an
 * `action` is live from the start, as it says where to send it.
 */
export function Form({
  ref,
  busy,
  inert,
  action,
  onSubmitCapture,
  children,
  ...props
}: FormProps) {
  const formRef = useSharedRef(ref)
  const hydrated = useHydrated()

  // As the page loads, the browser passes over a field with `autoFocus` that is inert, and React leaves that
  // to the browser. The attribute is in what the server has rendered alone
  useLayoutEffect(() => {
    if (hydrated && !action && document.activeElement === document.body) {
      formRef.current!.querySelector<HTMLElement>('[autofocus]')?.focus({
        preventScroll: true
      })
    }
  }, [formRef, hydrated, action])

  return (
    <form
      {...props}
      ref={formRef}
      action={action}
      inert={inert || !(hydrated || action)}
      onSubmitCapture={onBusy(busy, onSubmitCapture)}
    >
      <FormBusyContext value={busy}>
        {children}
      </FormBusyContext>
    </form>
  )
}

export interface FormFieldProps extends ComponentPropsWithRef<'div'> {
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
  invalid?: boolean
}

/**
 * One control of a form with its `FormLabel`, `FormHint` and `FormMessage`. They find each other by
 * its `id`, in any order and wherever they stand in it.
 */
export function FormField({
  id,
  invalid,
  children,
  ...props
}: FormFieldProps) {
  const state = useFieldState(id, invalid)

  return (
    <div {...props}>
      <FormFieldContext
        value={{
          ...state,
          controlId: state.id
        }}
      >
        {children}
      </FormFieldContext>
    </div>
  )
}

export interface FormFieldsetProps extends ComponentPropsWithRef<'fieldset'> {
  /**
   * The ids of its hint and its message derive from it. Left out, it is made.
   */
  id?: string
  /**
   * The answer is wrong, and its `FormMessage` says why: each of its controls is `aria-invalid`. Say
   * `false` while it is not, as in a `FormField`.
   */
  invalid?: boolean
}

/**
 * Controls of a form that answer one question, such as a group of radios, under a `<legend>`. Each of
 * them is described by the `FormHint` and the `FormMessage` of the fieldset, since some screen readers
 * leave the description of a group unread. One in a `FormField` of its own is described by the field
 * first, and then by the fieldset.
 */
export function FormFieldset({
  className,
  id,
  invalid,
  children,
  ...props
}: FormFieldsetProps) {
  const state = useFieldState(id, invalid)

  return (
    <fieldset
      className={clsx(styles.fieldset, className)}
      id={state.id}
      {...props}
    >
      <FormFieldContext value={state}>
        {children}
      </FormFieldContext>
    </fieldset>
  )
}

export interface FormLabelProps extends Omit<ComponentPropsWithRef<'label'>, 'htmlFor'> {}

/**
 * The label of the control of its `FormField`. While the form is busy it refuses a press, which on an
 * iPhone would open the list of a busy select.
 */
export function FormLabel({
  onMouseDownCapture,
  onClickCapture,
  children,
  ...props
}: FormLabelProps) {
  const busy = use(FormBusyContext)
  const { controlId } = use(FormFieldContext)

  return (
    <label
      {...props}
      htmlFor={controlId}
      onMouseDownCapture={onBusy(busy, onMouseDownCapture)}
      onClickCapture={onBusy(busy, onClickCapture)}
    >
      {children}
    </label>
  )
}

export type FormControlProps<T extends ElementType> = FormAsProps<T>

/**
 * A control of a form, the one given in `as`. It is busy while the form is, or by its own `busy`. In
 * a `FormField` it takes the id that the label points at, and there it is the only one. In a field
 * and in a `FormFieldset` it is described by the hint and the message, and then by its own
 * `aria-describedby`. It is invalid while they are, unless its own `aria-invalid` says otherwise, such
 * as that of a choice which the message of the fieldset is not about.
 */
export function FormControl<T extends ElementType>(props: FormControlProps<T>): JSX.Element

export function FormControl({
  as: Component,
  id,
  busy,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  children,
  ...props
}: AnyControlProps) {
  const formBusy = use(FormBusyContext)
  const field = use(FormFieldContext)

  return (
    <Component
      {...props}
      id={field.controlId ?? id}
      busy={formBusy || busy}
      aria-describedby={getDescribedBy(field.id, field.describedBy, describedBy)}
      aria-invalid={invalid ?? field.invalid}
    >
      {children}
    </Component>
  )
}

export type FormButtonProps<T extends ElementType> = FormAsProps<T>

/**
 * A button of a form, the one given in `as`, that must not be pressed while the form is busy: the one
 * that submits it, or one that changes a field, such as Clear in an `InputGroup`.
 */
export function FormButton<T extends ElementType>(props: FormButtonProps<T>): JSX.Element

export function FormButton({
  as: Component,
  busy,
  children,
  ...props
}: AnyControlProps) {
  const formBusy = use(FormBusyContext)

  return (
    <Component
      {...props}
      busy={formBusy || busy}
    >
      {children}
    </Component>
  )
}

export interface FormHintProps extends Omit<ComponentPropsWithRef<'div'>, 'id'> {}

/**
 * What to know before filling in the control of its field, or the controls of its fieldset: read with
 * each as its description. A press on a button in it leaves focus in the control, as in a `FormMessage`.
 */
export function FormHint({
  onMouseDown,
  children,
  ...props
}: FormHintProps) {
  const { id } = use(FormFieldContext)

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it only keeps focus when a button in it is pressed
    <div
      {...props}
      id={getHintId(id)}
      onMouseDown={unlessPrevented(onMouseDown, keepFocus)}
    >
      {children}
    </div>
  )
}

export interface FormMessageProps extends Omit<ComponentPropsWithRef<'div'>, 'id'> {}

/**
 * What a field or a fieldset has to say of what is in it, such as an error: announced as it comes, and
 * read with the control as its description. Render it without a message too: one that comes into the
 * page together with its words may go unheard. Empty, it takes no place in the layout. A press on a
 * button in it leaves focus in the control: checked as if the person had left it, the control would have
 * an error, which may take the button away before the press has ended.
 */
export function FormMessage({
  className,
  onMouseDown,
  children,
  ...props
}: FormMessageProps) {
  const { id } = use(FormFieldContext)

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it only keeps focus when a button in it is pressed
    <div
      className={clsx(styles.message, className)}
      aria-live='polite'
      {...props}
      id={getMessageId(id)}
      onMouseDown={unlessPrevented(onMouseDown, keepFocus)}
    >
      {children}
    </div>
  )
}

export interface FormRefusalProps extends Omit<ComponentPropsWithRef<'div'>, 'role' | 'inert'> {
  /**
   * What has been refused, such as the files that a field has not taken. A new object is a new refusal: it is
   * brought into view and announced again, in the same words too.
   */
  of: object
}

/**
 * Why a field has not taken what it was given, such as a file that is too large. It stands in the `FormMessage` of
 * the field or the fieldset, or in a live region of a control that says it itself, is brought into view as it comes,
 * and is announced each time. The field keeps what it held, so it is not `invalid` by that. It holds words, or a card
 * of them, and nothing that takes focus: they are drawn anew as they are announced, a moment after they are seen, and
 * it is `inert` until then.
 */
export function FormRefusal({
  ref,
  of,
  children,
  ...props
}: FormRefusalProps) {
  const refusalRef = useSharedRef(ref)
  const [said, setSaid] = useState<object>()
  const silent = said !== of

  useEffect(() => showRefusal(refusalRef.current!, () => setSaid(() => of)), [refusalRef, of])

  return (
    <div
      {...props}
      ref={refusalRef}
      // By an object of its own a screen reader would hear new words twice: from that and from the live region
      role='none'
      inert={silent}
    >
      <Fragment key={Number(silent)}>
        {children}
      </Fragment>
    </div>
  )
}

export interface FormResultProps extends ComponentPropsWithRef<'div'> {}

/**
 * What has come of a submit and no single field speaks for, such as "Saved" or "Wrong email or password". It
 * stands under the buttons, is announced as it comes, and is brought into view. Render it without words too,
 * as a `FormMessage`. While the form is busy it shows nothing: what it says is of the submit before, and when
 * the next one comes to the same, the same words are announced again. For that it stays empty for a moment after
 * a submit, however soon the answer has come.
 */
export function FormResult({
  ref,
  className,
  children,
  ...props
}: FormResultProps) {
  const resultRef = useSharedRef(ref)
  const busy = use(FormBusyContext)
  const [held, setHeld] = useState(false)

  useEffect(() => watchResult(resultRef.current!), [resultRef])

  useEffect(() => {
    if (busy) {
      holdResult(setHeld)
    }
  }, [busy])

  return (
    <div
      className={clsx(styles.result, className)}
      aria-live='polite'
      {...props}
      ref={resultRef}
    >
      {!busy && !held && children}
    </div>
  )
}
