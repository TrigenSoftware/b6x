/**
 * The id of the hint of a field or a fieldset.
 * @param id - The id of the field or the fieldset. None outside of one.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getHintId(id: string | undefined) {
  return id && `${id}-hint`
}

/**
 * The id of the message of a field or a fieldset.
 * @param id - The id of the field or the fieldset. None outside of one.
 * @returns The id.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getMessageId(id: string | undefined) {
  return id && `${id}-message`
}

/**
 * The `aria-describedby` of a control: the hint and the message of its field or fieldset, and then
 * what else describes it. It names both whether they are there or not, as the browser passes over an
 * id of nothing, so no part has to tell the control that it is on the page.
 * @param id - The id of the field or the fieldset. None outside of one.
 * @param describedBy - What describes the fieldset round the field, and the control's own `aria-describedby`.
 * @returns The ids, or `undefined` when there are none.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getDescribedBy(id: string | undefined, ...describedBy: (string | null | undefined)[]) {
  return [getHintId(id), getMessageId(id), ...describedBy].filter(Boolean).join(' ') || undefined
}
