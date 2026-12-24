import {
  type ComponentPropsWithRef,
  type ReactNode,
  createContext,
  use
} from 'react'
import {
  getTabId,
  getTabPanelId,
  pressTabKey,
  scrollToTab
} from '@b6x/common/components/Tabs'
import clsx from 'clsx'
import styles from '@b6x/common/components/Tabs/Tabs.module.css'
import { useId } from '../../hooks/index.ts'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'

interface TabsState {
  id: string
  value: string
  onSelect(value: string): void
}

const TabsContext = /* @__PURE__ */ createContext<TabsState | null>(null)

export interface TabsProps {
  /**
   * What the ids of its parts derive from. Left out, it is made.
   */
  id?: string
  /**
   * The `value` of the tab that is selected, and of its panel.
   */
  value: string
  /**
   * A `TabList` of `Tab`s, and a `TabPanel` for each.
   */
  children: ReactNode
  /**
   * A person selects another tab.
   */
  onSelect(value: string): void
}

/**
 * Parts of a page that take turns in one place: a `TabList` of `Tab`s, and a `TabPanel` for each. It
 * renders nothing of its own.
 */
export function Tabs({
  id,
  value,
  onSelect,
  children
}: TabsProps) {
  const tabsId = useId(id)

  return (
    <TabsContext
      value={{
        id: tabsId,
        value,
        onSelect
      }}
    >
      {children}
    </TabsContext>
  )
}

export type TabListProps = Omit<ComponentPropsWithRef<'div'>, 'role' | 'tabIndex'>

/**
 * The tabs in a row, or in a column with `aria-orientation='vertical'`. It is one stop of Tab, the selected
 * tab. The arrows go from tab to tab and round, Home and End to the first and the last, and select the one
 * they come to. Give it a name, `aria-label` or `aria-labelledby`.
 */
export function TabList({
  onKeyDown,
  children,
  ...props
}: TabListProps) {
  return (
    <div
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        pressTabKey(event)
      }}
      role='tablist'
      // Firefox has a stop of Tab on what scrolls
      tabIndex={-1}
    >
      {children}
    </div>
  )
}

export interface TabProps extends Omit<ButtonProps, 'as' | 'id' | 'role' | 'tabIndex' | 'aria-selected' | 'aria-controls'> {
  /**
   * What tells it from the others. Its `TabPanel` has the same.
   */
  value: string
  'aria-selected'?: never
  'aria-controls'?: never
}

/**
 * A tab of a `TabList`, a `Button`. The application draws the selected one under `[aria-selected=true]`.
 * The arrows pass over a disabled one.
 */
export function Tab({
  value,
  onClick,
  children,
  ...props
}: TabProps) {
  const {
    id,
    value: current,
    onSelect
  } = use(TabsContext)!
  const selected = value === current

  return (
    <Button
      {...props}
      id={getTabId(id, value)}
      role='tab'
      tabIndex={selected ? 0 : -1}
      onClick={(event) => {
        onClick?.(event)

        if (!event.defaultPrevented) {
          scrollToTab(event.currentTarget)

          if (!selected) {
            onSelect(value)
          }
        }
      }}
      aria-selected={selected}
      aria-controls={getTabPanelId(id, value)}
    >
      {children}
    </Button>
  )
}

export interface TabPanelProps extends Omit<ComponentPropsWithRef<'div'>, 'id' | 'role' | 'hidden' | 'aria-label' | 'aria-labelledby'> {
  /**
   * The `value` of its tab.
   */
  value: string
  /**
   * Its tab names it.
   */
  'aria-label'?: never
  'aria-labelledby'?: never
}

/**
 * What a `Tab` shows. While another tab is selected it stays in the page, hidden, with all that was done in
 * it. The Tab key goes from its tab to the panel itself, as there may be nothing in it to focus: with
 * `tabIndex={-1}` it goes on to what there is.
 */
export function TabPanel({
  className,
  value,
  children,
  ...props
}: TabPanelProps) {
  const {
    id,
    value: current
  } = use(TabsContext)!

  return (
    <div
      className={clsx(styles.panel, className)}
      tabIndex={0}
      {...props}
      id={getTabPanelId(id, value)}
      hidden={value !== current}
      role='tabpanel'
      aria-labelledby={getTabId(id, value)}
    >
      {children}
    </div>
  )
}
