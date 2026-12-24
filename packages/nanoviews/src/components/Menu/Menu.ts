import {
  type WritableSignal,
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
  effect$,
  fragment,
  polymorphic$,
  useId
} from 'nanoviews'
import {
  type MenuStart,
  focusMenu,
  getMenuId,
  pressMenuKey,
  pressMenuTriggerKey
} from '@b6x/common/components/Menu'
import styles from '@b6x/common/components/Menu/Menu.module.css'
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
  /**
   * The item that focus starts on, while it is open.
   */
  $start: WritableSignal<MenuStart | undefined>
}

function Menu$(id?: string): MenuState {
  return {
    id: useId(id),
    $trigger: signal<HTMLButtonElement | null>(null),
    $start: signal<MenuStart>()
  }
}

export interface MenuProps {
  /**
   * The id of its button. That of its list derives from it. Left out, it is made.
   */
  id?: string
}

/**
 * The actions of a button: a `MenuTrigger`, and a `MenuList` of `MenuItem`s that it opens. It renders
 * nothing of its own. A press, Enter, Space or the arrow down opens it with focus on its first item,
 * or in a menu of choices alone on the chosen one, and the arrow up with focus on the last. As it
 * closes, focus is back on the button, unless the person has taken it elsewhere.
 */
export const Menu = /* @__PURE__ */ component$(({ id }: MenuProps, children) => (
  context$(
    provide(Menu$, Menu$(id))
  )(
    fragment(...children)
  )
))

interface BaseMenuTriggerProps {
  /**
   * That of its `Menu`.
   */
  id?: never
  'aria-haspopup'?: never
  'aria-expanded'?: never
  'aria-controls'?: never
}

export type MenuTriggerProps<T extends PolymorphicTarget> = BaseMenuTriggerProps & {
  as: T
} & Omit<PropsOf<T>, keyof BaseMenuTriggerProps | 'as'>

interface AnyTriggerProps extends Attributes<'button'> {
  as(props: Attributes<'button'>): ComponentInstance
}

/**
 * The button that opens a `Menu`, the one given in `as`. A second press of it closes the menu.
 */
export const MenuTrigger = /* @__PURE__ */ component$(({
  ref,
  as,
  onClick,
  onKeyDown,
  ...props
}: AnyTriggerProps, children: Children) => {
  const {
    id,
    $trigger,
    $start
  } = inject(Menu$)

  return (
    as({
      ...props,
      ref: [$trigger, ref],
      id,
      onClick(event) {
        onClick?.(event)

        if (!event.defaultPrevented) {
          $start($start() ? undefined : 'first')
        }
      },
      onKeyDown(event) {
        onKeyDown?.(event)

        const nextStart = pressMenuTriggerKey(event)

        if (nextStart) {
          $start(nextStart)
        }
      },
      'aria-haspopup': 'menu',
      'aria-expanded': () => Boolean($start()),
      'aria-controls': getMenuId(id)
    })(
      ...children
    )
  )
}) as <T extends PolymorphicTarget>(props: MenuTriggerProps<T>) => ReturnType<T>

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
    $start
  } = inject(Menu$)

  effect$(() => {
    const start = $start()

    if (start) {
      focusMenu(id, start)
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
    $start
  } = inject(Menu$)
  const onClose = () => $start(undefined)

  return (
    Popover({
      class: [styles.list, className],
      ...props,
      id: getMenuId(id),
      open: () => Boolean($start()),
      anchor: $trigger,
      onCancel(event) {
        // As on a phone: a finger outside closes the menu and presses nothing there
        event.preventDefault()
        onClose()
      },
      onKeyDown(event) {
        onKeyDown?.(event)

        if (pressMenuKey(event)) {
          onClose()
        }
      },
      role: 'menu',
      // A press between its items leaves focus in it
      tabIndex: -1,
      'aria-labelledby': id
    })(
      MenuContents()(
        ...children
      )
    )
  )
})

interface BaseMenuItemProps {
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

export type MenuItemProps = BaseMenuItemProps & Omit<ButtonProps, keyof BaseMenuItemProps>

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
  const { $start } = inject(Menu$)

  return (
    Button({
      class: [styles.item, className],
      role: 'menuitem',
      ...props,
      tabIndex: -1,
      onClick(event) {
        onClick?.(event)

        if (!event.defaultPrevented) {
          $start(undefined)
        }
      }
    })(
      ...children
    )
  )
})
