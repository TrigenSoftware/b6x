import type {
  FocusingEvent,
  KeyEvent
} from '../../events.types.ts'
import { isComposing } from '../../events.ts'
import {
  focusWithoutKeyboard,
  getSeenTop
} from '../../focus.ts'

/**
 * The option that is highlighted as the list of a combobox opens: by the arrow down the first one, by the
 * arrow up the last, and none as a person types or presses the field.
 */
export type ComboboxStart = 'first' | 'last' | 'none'

const OPTION = '[role=option]:not(:disabled, [hidden], [hidden] *)'
// How high the room for the list is, for the stylesheets
const ROOM = '--comboboxSizeRoom'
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
export function pressCombobox(event: Pick<MouseEvent, 'target' | 'isTrusted'>) {
  const input = event.target as HTMLInputElement

  if (input.readOnly) {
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

  if (input.readOnly || isComposing(event)) {
    return
  }

  if ((key === 'ArrowDown' || key === 'ArrowUp') && !isHeld) {
    const down = key === 'ArrowDown'

    // The caret stays where it is
    event.preventDefault()

    if (input.ariaExpanded === 'true') {
      const options = getOptions(list!)
      // Of none of them it is -1: then the first is the next one, and the last the one before
      const index = options.indexOf(highlighted!)
      const option = options.at(down ? (index + 1) % options.length : Math.max(index, 0) - 1)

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

// By hand, as the browser takes what the on-screen keyboard covers for room, and Chrome before 159 keeps the room that
// there was before a scroll. Over the field the first options are the farthest from it, so the list goes there only for
// twice the room. It comes back once there is as much under it, so that no scroll takes it to less room than it has
function watchPlace(popover: HTMLElement, input: HTMLElement, signal: AbortSignal) {
  const options = {
    capture: true,
    signal
  }
  const place = () => {
    const {
      top,
      bottom,
      left,
      width
    } = input.getBoundingClientRect()
    const seenTop = getSeenTop()
    const over = top - seenTop
    const under = seenTop + visualViewport!.height - bottom
    // Less a pixel, as a phone puts the field in the very middle of what its keyboard leaves, give or take a part of one
    const isOver = over - 1 > (popover.dataset.side === 'top' ? under : 2 * under)

    popover.dataset.side = isOver ? 'top' : 'bottom'
    popover.style.setProperty(ROOM, `${isOver ? over : under}px`)

    // Safari 18 cannot place it by the field, and would leave it in the middle of the window. In the page, so that
    // a scroll takes it along, and by a `margin`, as the `inset` is the gap of the application
    if (!CSS.supports('position-area', 'block-end')) {
      Object.assign(popover.style, {
        position: 'absolute',
        margin: isOver
          ? `auto auto ${document.documentElement.clientHeight - top - scrollY}px ${left + scrollX}px`
          : `${bottom + scrollY}px auto auto ${left + scrollX}px`,
        minInlineSize: `${width}px`
      })
    }
  }

  place()
  // The keyboard comes after the press that opens the list, and the scroll that brings the field into sight after that
  visualViewport!.addEventListener('resize', place, options)
  visualViewport!.addEventListener('scroll', place, options)
  // Of a dialog around it too
  addEventListener('scroll', place, options)
}

/**
 * Keep the options of an open combobox: which one is highlighted, as they come and go and as a mouse moves
 * over them, and whether there is any, which is what the field is expanded by. What a person types takes
 * the highlight off, and so do an option that goes and a mouse that leaves the list. While the list is
 * `aria-busy`, its options are those of the former text, and none is highlighted by itself. The place of the
 * list is picked here too, and the stylesheets read it: the side of the field from `data-side`, and how high
 * the room there is from `--comboboxSizeRoom`.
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

  watchPlace(popover, input, signal)
  observer.observe(popover, {
    childList: true,
    subtree: true,
    attributeFilter: ['aria-busy', 'disabled', 'hidden']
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

  return () => {
    controller.abort()
    observer.disconnect()
    highlight(input, undefined)
    input.ariaExpanded = 'false'
  }
}
