import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import { isComposing } from '../../events.ts'
import {
  focusWithoutKeyboard,
  getSeenTop
} from '../../focus.ts'
import {
  getNextItem,
  getPreviousItem
} from '../../items.ts'

/**
 * The option that is highlighted as the list of a combobox opens: by the arrow down the first one, by the
 * arrow up the last, and none as a person types or presses the field.
 */
export type ComboboxStart = 'first' | 'last' | 'none'

const OPTION = '[role=option]:not(:disabled)'
const NEAREST: ScrollIntoViewOptions = {
  block: 'nearest'
}

/* @__NO_SIDE_EFFECTS__ */
function getOptions(list: Element) {
  return [...list.querySelectorAll<HTMLElement>(OPTION)]
}

/* @__NO_SIDE_EFFECTS__ */
function getHighlighted(input: Element) {
  return document.getElementById(input.getAttribute('aria-activedescendant') ?? '')
}

function highlight(input: Element, option: HTMLElement | undefined) {
  const highlighted = getHighlighted(input)

  if (highlighted) {
    highlighted.ariaSelected = 'false'
  }

  if (option) {
    option.ariaSelected = 'true'
    input.setAttribute('aria-activedescendant', option.id)
  } else {
    input.removeAttribute('aria-activedescendant')
  }
}

/**
 * Do what a press does on the field of a combobox, which opens its list. A script presses it too, by `click()`,
 * as a button of the application does that opens the list. The field takes focus then, as the keys of the list
 * are in it, and leaves the on-screen keyboard down, which would cover the list.
 * @param event - The `click` of the field.
 * @returns Whether the list is to open, with no option highlighted, whatever an arrow has asked for before. One
 * that shows its options already stays as it is.
 */
export function pressCombobox(event: Pick<MouseEvent, 'target' | 'isTrusted' | 'defaultPrevented'>) {
  const input = event.target as HTMLInputElement

  if (event.defaultPrevented || input.readOnly) {
    return false
  }

  if (!event.isTrusted) {
    focusWithoutKeyboard(input)
  }

  return input.ariaExpanded !== 'true'
}

/**
 * Do what a key does in the field of a combobox. The arrows open its list, and then go through the options
 * and round. Enter takes the option that is highlighted. With none, it closes the list and goes on to the
 * form, unless the first option is only not highlighted yet.
 * @param event - The `keydown` of the field.
 * @param autoHighlight - Whether the first option is highlighted by itself.
 * @param setStart - Opens the list on an option, or closes it.
 */
export function pressComboboxKey(
  event: KeyEvent & FocusingEvent & Pick<KeyboardEvent, 'keyCode' | 'shiftKey'>,
  autoHighlight: boolean | undefined,
  setStart: (start: ComboboxStart | undefined) => void
) {
  const { key } = event
  const input = event.target as HTMLInputElement
  const list = document.getElementById(input.getAttribute('aria-controls')!)
  const highlighted = getHighlighted(input)
  // For the caret and the selection. Alt is not: with it the arrow down opens a list, as that of a select
  const isHeld = event.ctrlKey || event.metaKey || event.shiftKey

  if (event.defaultPrevented || input.readOnly || isComposing(event)) {
    return
  }

  if ((key === 'ArrowDown' || key === 'ArrowUp') && !isHeld) {
    const down = key === 'ArrowDown'

    // The caret stays where it is
    event.preventDefault()

    if (input.ariaExpanded === 'true') {
      const option = (down ? getNextItem : getPreviousItem)(getOptions(list!), highlighted)

      highlight(input, option)
      option?.scrollIntoView(NEAREST)
    } else {
      setStart(down ? 'first' : 'last')
    }
  } else if (key === 'Enter') {
    if (highlighted) {
      event.preventDefault()
      highlighted.click()
    } else if (autoHighlight && list?.ariaBusy === 'true') {
      event.preventDefault()
    } else {
      setStart(undefined)
    }
  }
}

// By hand, where the browser cannot place it by the field, as in Safari 18: it would leave it in the middle
// of the window, over the field or under the on-screen keyboard
function watchPlace(popover: HTMLElement, input: HTMLElement, signal: AbortSignal) {
  const place = () => {
    const {
      left,
      bottom,
      width
    } = input.getBoundingClientRect()

    Object.assign(popover.style, {
      position: 'absolute',
      inset: `${bottom + scrollY}px auto auto ${left + scrollX}px`,
      minInlineSize: `${width}px`
    })
  }

  place()
  // It goes with the page by itself, but not with a box that scrolls, such as a dialog
  addEventListener('scroll', place, {
    capture: true,
    signal
  })
}

/**
 * Keep the options of an open combobox: which one is highlighted, as they come and go and as a mouse moves
 * over them, and whether there is any, which is what the field is expanded by. What a person types takes
 * the highlight off, and so do an option that goes and a mouse that leaves the list. While the list is
 * `aria-busy`, its options are those of the former text, and none is highlighted by itself. The side of the
 * field for the list is picked here too, and the stylesheet reads it from `data-side`.
 * @param popover - The open popover with the list.
 * @param input - The field.
 * @param start - The option to start on, once there is one.
 * @param autoHighlight - Whether the first option is highlighted by itself.
 * @param onClose - Closes the popover: the field has come to take no value, as while it is busy.
 * @returns A function that stops it.
 */
export function watchOptions(
  popover: HTMLElement,
  input: HTMLInputElement,
  start: ComboboxStart,
  autoHighlight: boolean | undefined,
  onClose: () => void
) {
  const controller = new AbortController()
  const { signal } = controller
  // What the arrow that has opened the list asks for, until there are options
  let awaited = start
  // The option highlighted by itself: as the others come, it gives way to the first of them
  let own: HTMLElement | undefined
  // The last one that a mouse has been at
  let pointed: HTMLElement | undefined
  const settle = () => {
    const options = getOptions(popover)
    const highlighted = getHighlighted(input)!

    input.ariaExpanded = String(options.length > 0)

    if (input.matches(':read-only')) {
      onClose()
    } else if (awaited !== 'none' && options.length) {
      const option = awaited === 'first' ? options[0] : options.at(-1)!

      awaited = 'none'
      highlight(input, option)
      option.scrollIntoView(NEAREST)
    } else if (highlighted === own || !options.includes(highlighted)) {
      own = autoHighlight && !popover.querySelector('[aria-busy=true]') ? options[0] : undefined
      highlight(input, own)
    }
  }
  const observer = new MutationObserver(settle)
  // By hand, as the browser places it with no regard to the on-screen keyboard. Over the field its first options are
  // the ones that go out of sight, so it is there only for twice the room
  const turn = () => {
    const {
      top,
      bottom
    } = input.getBoundingClientRect()
    const seenTop = getSeenTop()

    popover.dataset.side = top - seenTop > 2 * (seenTop + visualViewport!.height - bottom) ? 'top' : 'bottom'
  }

  turn()
  // The keyboard comes after the press that opens the list
  visualViewport!.addEventListener('resize', turn, {
    signal
  })
  observer.observe(popover, {
    childList: true,
    subtree: true,
    attributeFilter: ['aria-busy', 'disabled']
  })
  observer.observe(input, {
    attributeFilter: ['readonly', 'disabled']
  })
  input.addEventListener('input', () => {
    awaited = 'none'
    highlight(input, undefined)
    settle()
    // The options of another text are seen from the first one
    getOptions(popover)[0]?.scrollIntoView(NEAREST)
  }, {
    signal
  })
  // Not `mouseover`: a list that opens or scrolls under a mouse at rest is not pointed at
  popover.addEventListener('mousemove', ({ target }) => {
    const option = (target as Element).closest<HTMLElement>(OPTION)

    if (option) {
      pointed = option
      highlight(input, option)
    }
  }, {
    signal
  })
  // One that it has only crossed is not left for Enter, and one that the arrows have gone to since is
  popover.addEventListener('mouseleave', () => {
    if (getHighlighted(input) === pointed) {
      highlight(input, undefined)
      settle()
    }
  }, {
    signal
  })
  // Focus stays in the field
  popover.addEventListener('mousedown', event => event.preventDefault(), {
    signal
  })
  settle()

  if (!CSS.supports('position-area', 'block-end')) {
    watchPlace(popover, input, signal)
  }

  return () => {
    controller.abort()
    observer.disconnect()
    highlight(input, undefined)
    input.ariaExpanded = 'false'
  }
}
