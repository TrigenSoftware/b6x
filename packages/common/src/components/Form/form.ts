import { lowerKeyboard } from '../../focus.ts'

// How long a screen reader is given no words before the same ones, in ms. It passes over those that it has just
// said: in Safari there have to be none for 100 of them, and Chrome joins what goes and comes at once
const SILENCE = 200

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
 * Bring words into view as they come. The stylesheet says how much is seen past them, by the `scroll-margin` of
 * what they stand in, and how smooth that is, by `scroll-behavior` of what scrolls. Where the on-screen keyboard
 * still covers them, that goes down, and focus stays in its field.
 * @param words - What they stand in.
 */
function bringIntoView(words: HTMLElement) {
  words.scrollIntoView({
    block: 'nearest'
  })

  const { pageTop, height } = visualViewport!
  // Where what is seen starts, as a rectangle is counted. Chrome counts that from the top of the window, which the
  // keyboard moves out of sight. An iPhone counts it from what is seen, so there it is 0, and less than that while
  // `pageTop` is still the one of before the scroll
  const top = Math.max(pageTop - scrollY, 0)

  // By more than a pixel, which is no keyboard. On an iPhone it covers the end of a dialog as tall as the window,
  // and what scrolls there knows nothing of it
  if (words.getBoundingClientRect().bottom > top + height + 1) {
    lowerKeyboard(document.activeElement as HTMLElement)
  }
}

/**
 * Bring the result of a form into view as it comes: the buttons that it stands under may be low in the window, or
 * at the end of what scrolls. One that is there as the page opens is left where it is.
 * @param result - What the result comes into, empty until then.
 * @returns A function that stops it.
 */
export function watchResult(result: HTMLElement) {
  let filled = !result.matches(':empty')
  const observer = new MutationObserver(() => {
    const wasFilled = filled

    filled = !result.matches(':empty')

    if (filled && !wasFilled) {
      bringIntoView(result)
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

/**
 * Keep the result of a form back for the silence from a submit on: the answer to that may come at once, and to the
 * same words as before.
 * @param onChange - Called with whether it is kept back, as that starts and as it ends.
 */
export function holdResult(onChange: (held: boolean) => void) {
  onChange(true)
  setTimeout(onChange, SILENCE, false)
}

/**
 * Show a refusal: bring it into view, and have it said after the silence, as its words may be those of the one
 * before. Of a few that come one upon another only the last is said.
 * @param refusal - What its words stand in, unread by a screen reader until they are said.
 * @param onSay - Called when it is time to say them, in new nodes: a live region tells only of what comes into it.
 * @returns A function that stops it.
 */
export function showRefusal(refusal: HTMLElement, onSay: () => void) {
  bringIntoView(refusal)

  const timeout = setTimeout(onSay, SILENCE)

  return () => clearTimeout(timeout)
}
