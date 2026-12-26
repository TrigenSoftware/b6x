import { lowerKeyboard } from '../../focus.ts'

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

/**
 * Bring the result of a form into view as it comes: the buttons that it stands under may be low in the window, or
 * at the end of what scrolls. One that is there as the page opens is left where it is. The stylesheet says how
 * much is seen past it, by its `scroll-margin`, and how smooth that is, by `scroll-behavior` of what scrolls.
 * Where the on-screen keyboard still covers it, that goes down, and focus stays in its field.
 * @param result - What the result comes into, empty until then.
 * @returns A function that stops it.
 */
export function watchResult(result: HTMLElement) {
  let filled = !result.matches(':empty')
  const observer = new MutationObserver(() => {
    const wasFilled = filled

    filled = !result.matches(':empty')

    if (filled && !wasFilled) {
      result.scrollIntoView({
        block: 'nearest'
      })

      const { pageTop, height } = visualViewport!
      // Where what is seen starts, as a rectangle is counted. Chrome counts that from the top of the window, which
      // the keyboard moves out of sight. An iPhone counts it from what is seen, so there it is 0, and less than that
      // while `pageTop` is still the one of before the scroll
      const top = Math.max(pageTop - scrollY, 0)

      // By more than a pixel, which is no keyboard. On an iPhone it covers the end of a dialog as tall as the
      // window, and there is nothing to scroll there
      if (result.getBoundingClientRect().bottom > top + height + 1) {
        lowerKeyboard(document.activeElement as HTMLElement)
      }
    }
  })

  // The words too: they may come into a text that is there already
  observer.observe(result, {
    childList: true,
    characterData: true,
    subtree: true
  })

  return () => observer.disconnect()
}
