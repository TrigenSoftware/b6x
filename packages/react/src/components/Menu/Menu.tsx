import {
  type JSX,
  type ElementType,
  type ReactNode,
  type RefObject,
  createContext,
  use,
  useImperativeHandle,
  useRef,
  useState
} from 'react'
import { unlessPrevented } from '@b6x/common'
import {
  type MenuStart,
  focusMenu,
  getMenuId,
  pressMenuKey,
  pressMenuTriggerKey
} from '@b6x/common/components/Menu'
import clsx from 'clsx'
import itemsStyles from '@b6x/common/items.module.css'
import type { AsElementProps } from '../../shared/types.ts'
import { useId } from '../../hooks/index.ts'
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
  triggerRef: RefObject<HTMLButtonElement | null>
  /**
   * The item that focus starts on as it opens.
   */
  startRef: RefObject<MenuStart>
  open: boolean
  /**
   * A person opens it, on the item that a key asks for, or closes it.
   */
  setOpen(open: boolean, start?: MenuStart): void
}

const MenuContext = /* @__PURE__ */ createContext<MenuState | null>(null)

export interface MenuProps {
  /**
   * The id of its button. That of its list derives from it. Left out, it is made.
   */
  id?: string
  /**
   * Whether it is open, in the hands of its owner, which may close it once the work of an item is over.
   * Left out, the menu opens and closes by itself.
   */
  open?: boolean
  /**
   * A `MenuTrigger` and a `MenuList`.
   */
  children: ReactNode
  /**
   * A person opens it or closes it. With `open` given its owner does that, or it stays.
   */
  onOpenChange?(open: boolean): void
}

/**
 * The actions of a button: a `MenuTrigger`, and a `MenuList` of `MenuItem`s that it opens. It renders
 * nothing of its own. A press, Enter, Space or the arrow down opens it with focus on its first item,
 * or in a menu of choices alone on the first that is chosen, and the arrow up with focus on the last.
 * As it closes, focus is back on the button, unless the person has taken it elsewhere.
 */
export function Menu({
  id,
  open,
  onOpenChange,
  children
}: MenuProps) {
  const triggerId = useId(id)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const startRef = useRef<MenuStart>('first')
  const [ownOpen, setOwnOpen] = useState(false)

  return (
    <MenuContext
      value={{
        id: triggerId,
        triggerRef,
        startRef,
        open: open ?? ownOpen,
        setOpen(nextOpen, start = 'first') {
          startRef.current = start
          setOwnOpen(nextOpen)
          onOpenChange?.(nextOpen)
        }
      }}
    >
      {children}
    </MenuContext>
  )
}

interface BaseMenuTriggerProps<T extends ElementType> {
  as: T
  /**
   * That of its `Menu`.
   */
  id?: never
  'aria-haspopup'?: never
  'aria-expanded'?: never
  'aria-controls'?: never
}

export type MenuTriggerProps<T extends ElementType> = AsElementProps<T, BaseMenuTriggerProps<T>>

/**
 * The button that opens a `Menu`, the one given in `as`. A second press of it closes the menu.
 */
export function MenuTrigger<T extends ElementType>(props: MenuTriggerProps<T>): JSX.Element

export function MenuTrigger({
  ref,
  as: Component,
  onClick,
  onKeyDown,
  children,
  ...props
}: MenuTriggerProps<'button'>) {
  const {
    id,
    triggerRef,
    open,
    setOpen
  } = use(MenuContext)!

  // The element has one ref, and it is taken: the consumer's gets the same element
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- with another `as` it is another element
  useImperativeHandle(ref, () => triggerRef.current!, [triggerRef, Component])

  return (
    <Component
      {...props}
      ref={triggerRef}
      id={id}
      onClick={unlessPrevented(onClick, () => setOpen(!open))}
      onKeyDown={unlessPrevented(onKeyDown, (event) => {
        const start = pressMenuTriggerKey(event)

        if (start && !open) {
          setOpen(true, start)
        }
      })}
      aria-haspopup='menu'
      aria-expanded={open}
      aria-controls={getMenuId(id)}
    >
      {children}
    </Component>
  )
}

export interface MenuListProps extends Omit<PopoverProps, 'id' | 'open' | 'anchor' | 'role' | 'tabIndex' | 'onOpen' | 'onCancel' | 'aria-label' | 'aria-labelledby'> {
  /**
   * Its button names it.
   */
  'aria-label'?: never
  'aria-labelledby'?: never
}

/**
 * The menu itself, a `Popover` of `MenuItem`s at its button. The arrows go through them and round, and
 * Home and End to the first and the last. Escape, a press outside and Tab close it, and a finger outside
 * does nothing else: what is under it is not pressed. A group in it is an element with `role='group'` and
 * a name, and a line between items an `<hr>`. Items still on their way leave focus on the menu, which is
 * `aria-busy` then.
 */
export function MenuList({
  className,
  onKeyDown,
  children,
  ...props
}: MenuListProps) {
  const {
    id,
    triggerRef,
    startRef,
    open,
    setOpen
  } = use(MenuContext)!
  const onClose = () => setOpen(false)

  return (
    <Popover
      className={clsx(itemsStyles.list, className)}
      {...props}
      id={getMenuId(id)}
      open={open}
      anchor={triggerRef}
      onOpen={() => {
        focusMenu(id, startRef.current)
        // The next to open it may be its owner, and that is on the first
        startRef.current = 'first'
      }}
      onCancel={(event) => {
        // As on a phone: a finger outside closes the menu and presses nothing there
        event.preventDefault()
        onClose()
      }}
      onKeyDown={unlessPrevented(onKeyDown, (event) => {
        if (pressMenuKey(event)) {
          onClose()
        }
      })}
      role='menu'
      aria-labelledby={id}
    >
      {children}
    </Popover>
  )
}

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

export type MenuItemProps<T extends ElementType = 'button'> = ButtonProps<T, BaseMenuItemProps>

/**
 * An item of a `MenuList`: a `Button`, or with `as` a link, which Space presses too. Chosen, it closes the
 * menu, unless its `onClick` prevents that, as the item of a choice of a few may. The arrows pass over a
 * disabled one.
 */
export function MenuItem<T extends ElementType = 'button'>(props: MenuItemProps<T>): JSX.Element

export function MenuItem({
  className,
  onClick,
  children,
  ...props
}: MenuItemProps) {
  const { setOpen } = use(MenuContext)!

  return (
    <Button
      className={clsx(itemsStyles.item, className)}
      role='menuitem'
      {...props}
      tabIndex={-1}
      onClick={unlessPrevented(onClick, () => setOpen(false))}
    >
      {children}
    </Button>
  )
}
