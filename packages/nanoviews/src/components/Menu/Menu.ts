import {
  type WritableSignal,
  inject,
  provide,
  signal
} from 'nanoviews/store'
import {
  type ElementFactory,
  type PolymorphicProps,
  component$,
  context$,
  effect$,
  fragment,
  polymorphic$,
  useId
} from 'nanoviews'
import { unlessPrevented } from '@b6x/common'
import {
  focusMenu,
  getMenuId,
  pressMenuKey,
  pressMenuTriggerKey
} from '@b6x/common/components/Menu'
import itemsStyles from '@b6x/common/items.module.css'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'
import {
  type PopoverProps,
  Popover
} from '../Popover/index.ts'

interface MenuState {
  id: string
  $trigger: WritableSignal<HTMLButtonElement | null>
  $open: WritableSignal<boolean>
}

function Menu$({
  id,
  $open = signal(false)
}: MenuProps = {}): MenuState {
  return {
    id: useId(id),
    $trigger: signal<HTMLButtonElement | null>(null),
    $open
  }
}

export interface MenuProps {
  /**
   * The id of its button. That of its list derives from it. Left out, it is made.
   */
  id?: string
  /**
   * Whether it is open. The menu writes to it, and so may its owner, such as to close it once the work of
   * an item is over. Left out, it is made.
   */
  $open?: WritableSignal<boolean>
}

/**
 * The actions of a button: a `MenuTrigger`, and a `MenuList` of `MenuItem`s that it opens. It renders
 * nothing of its own. A press, Enter, Space or the arrow down opens it with focus on its first item,
 * or in a menu of choices alone on the first that is chosen, and the arrow up with focus on the last.
 * As it closes, focus is back on the button, unless the person has taken it elsewhere.
 */
export const Menu = /* @__PURE__ */ component$((props: MenuProps, children) => (
  context$(
    provide(Menu$, Menu$(props))
  )(
    fragment(...children)
  )
))

export interface MenuTriggerProps extends PolymorphicProps<'button'> {
  as: ElementFactory<'button'>
  /**
   * That of its `Menu`.
   */
  id?: never
  'aria-haspopup'?: never
  'aria-expanded'?: never
  'aria-controls'?: never
}

/**
 * The button that opens a `Menu`, the one given in `as`. A second press of it closes the menu.
 */
export const MenuTrigger = /* @__PURE__ */ polymorphic$(({
  ref,
  as,
  onClick,
  onKeyDown,
  ...props
}: MenuTriggerProps, children) => {
  const {
    id,
    $trigger,
    $open
  } = inject(Menu$)

  return (
    as({
      ...props,
      ref: [$trigger, ref],
      id,
      onClick: unlessPrevented(onClick, () => $open(!$open())),
      onKeyDown: unlessPrevented(onKeyDown, (event) => {
        const start = pressMenuTriggerKey(event)

        if (start && !$open()) {
          $open(true)
          // It has opened by now, with focus on the first
          focusMenu(id, start)
        }
      }),
      'aria-haspopup': 'menu',
      'aria-expanded': $open,
      'aria-controls': getMenuId(id)
    })(
      ...children
    )
  )
})

export interface MenuListProps extends Omit<PopoverProps, 'id' | 'open' | 'anchor' | 'role' | 'tabIndex' | 'onCancel' | 'aria-label' | 'aria-labelledby'> {
  /**
   * Its button names it.
   */
  'aria-label'?: never
  'aria-labelledby'?: never
}

// Comes with the items, so that they are there as it gives focus to one
const MenuContents = /* @__PURE__ */ component$((_props, children) => {
  const {
    id,
    $open
  } = inject(Menu$)

  effect$(() => {
    if ($open()) {
      focusMenu(id, 'first')
    }
  })

  return fragment(...children)
})

/**
 * The menu itself, a `Popover` of `MenuItem`s at its button. The arrows go through them and round, and
 * Home and End to the first and the last. Escape, a press outside and Tab close it, and a finger outside
 * does nothing else: what is under it is not pressed. A group in it is an element with `role='group'` and
 * a name, and a line between items an `<hr>`. Items still on their way leave focus on the menu, which is
 * `aria-busy` then.
 */
export const MenuList = /* @__PURE__ */ component$(({
  class: className,
  onKeyDown,
  ...props
}: MenuListProps, children) => {
  const {
    id,
    $trigger,
    $open
  } = inject(Menu$)
  const onClose = () => $open(false)

  return (
    Popover({
      class: [itemsStyles.list, className],
      ...props,
      id: getMenuId(id),
      open: $open,
      anchor: $trigger,
      onCancel(event) {
        // As on a phone: a finger outside closes the menu and presses nothing there
        event.preventDefault()
        onClose()
      },
      onKeyDown: unlessPrevented(onKeyDown, (event) => {
        if (pressMenuKey(event)) {
          onClose()
        }
      }),
      role: 'menu',
      'aria-labelledby': id
    })(
      MenuContents()(
        ...children
      )
    )
  )
})

export interface MenuItemProps extends ButtonProps {
  /**
   * A choice is a `menuitemradio`, or a `menuitemcheckbox` where a few may be chosen, with
   * `aria-checked`.
   */
  role?: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox'
  /**
   * Out of the way of Tab: the arrows go from item to item.
   */
  tabIndex?: never
}

/**
 * An item of a `MenuList`: a `Button`, or with `as` a link, which Space presses too. Chosen, it closes the
 * menu, unless its `onClick` prevents that, as the item of a choice of a few may. The arrows pass over a
 * disabled one.
 */
export const MenuItem = /* @__PURE__ */ polymorphic$(({
  class: className,
  onClick,
  ...props
}: MenuItemProps, children) => {
  const { $open } = inject(Menu$)

  return (
    Button({
      class: [itemsStyles.item, className],
      role: 'menuitem',
      ...props,
      tabIndex: -1,
      onClick: unlessPrevented(onClick, () => $open(false))
    })(
      ...children
    )
  )
})
