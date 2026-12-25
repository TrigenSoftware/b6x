import type { LeavingEvent } from '../../events.types.ts'

/**
 * Keep the caret where it is as the password is shown or hidden: Chrome on Android sends it to the
 * start by the next frame, and what is typed next goes before the rest. Called before the type of the
 * input changes.
 * @param group - The password group, with its input in it.
 */
export function keepCaret(group: HTMLElement) {
  const input = group.querySelector('input')!
  const {
    selectionStart,
    selectionEnd
  } = input

  requestAnimationFrame(() => {
    // Only when it is at the start: a form that selects a refused password keeps its selection
    if (!input.selectionEnd) {
      input.setSelectionRange(selectionStart, selectionEnd)
    }
  })
}

/**
 * Hide a shown password on each submit of its form, before the form itself hears of it: the browser
 * then keeps no plain text of it among what was typed there.
 * @param group - The password group, with its input in it.
 * @param onHide - Called as it hides.
 * @returns The function that stops it.
 */
export function hideOnSubmit(group: HTMLElement, onHide: () => void) {
  const onSubmit = (event: Event) => {
    const input = group.querySelector('input')

    // Its form may be another than the one around it, by its `form` attribute
    if (event.target === input?.form) {
      keepCaret(group)
      // Firefox reads the form before React renders
      input.type = 'password'
      onHide()
    }
  }

  document.addEventListener('submit', onSubmit, true)

  return () => document.removeEventListener('submit', onSubmit, true)
}

/**
 * Hear of focus that leaves an element of a password group. The group is one control, and a form knows it by
 * its input. So where focus leaves the group from another part, such as the toggle, the input tells of it in
 * place of that part, by an event of its own.
 * @param event - The `focusout` that has come to the group.
 * @returns Whether focus has left the group, and it is the input that tells of it.
 */
export function leaveGroup(event: LeavingEvent) {
  const group = event.currentTarget as HTMLElement
  const input = group.querySelector('input')!
  const {
    target,
    relatedTarget
  } = event
  const left = !group.contains(relatedTarget as Node | null)

  if (left && target !== input) {
    event.stopPropagation()
    input.dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget
    }))

    return false
  }

  return left
}
