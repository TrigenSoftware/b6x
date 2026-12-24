import {
  type Signalish,
  DependencyNotFound,
  $get,
  inject,
  is,
  isNot,
  provide,
  when
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  context$,
  div,
  fragment,
  useId
} from 'nanoviews'
import {
  getTabId,
  getTabPanelId,
  pressTabKey,
  scrollToTab
} from '@b6x/common/components/Tabs'
import styles from '@b6x/common/components/Tabs/Tabs.module.css'
import {
  type ButtonProps,
  Button
} from '../Button/index.ts'

interface TabsState {
  id: string
  value: Signalish<string>
  onSelect(value: string): void
}

function Tabs$(): TabsState {
  throw new DependencyNotFound('Tabs$')
}

export interface TabsProps {
  /**
   * What the ids of its parts derive from. Left out, it is made.
   */
  id?: string
  /**
   * The `value` of the tab that is selected, and of its panel.
   */
  value: Signalish<string>
  /**
   * A person selects another tab.
   */
  onSelect(value: string): void
}

/**
 * Parts of a page that take turns in one place: a `TabList` of `Tab`s, and a `TabPanel` for each. It
 * renders nothing of its own.
 */
export const Tabs = /* @__PURE__ */ component$(({
  id,
  value,
  onSelect
}: TabsProps, children) => (
  context$(
    provide(Tabs$, {
      id: useId(id),
      value,
      onSelect
    })
  )(
    fragment(...children)
  )
))

export type TabListProps = Omit<Attributes<'div'>, 'role' | 'tabIndex'>

/**
 * The tabs in a row, or in a column with `aria-orientation='vertical'`. It is one stop of Tab, the selected
 * tab. The arrows go from tab to tab and round, Home and End to the first and the last, and select the one
 * they come to. Give it a name, `aria-label` or `aria-labelledby`.
 */
export const TabList = /* @__PURE__ */ component$(({ onKeyDown, ...props }: TabListProps, children) => (
  div({
    ...props,
    onKeyDown(event) {
      onKeyDown?.(event)
      pressTabKey(event)
    },
    role: 'tablist',
    // Firefox has a stop of Tab on what scrolls
    tabIndex: -1
  })(
    ...children
  )
))

export interface TabProps extends Omit<ButtonProps, 'as' | 'id' | 'role' | 'tabIndex' | 'value' | 'aria-selected' | 'aria-controls'> {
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
export const Tab = /* @__PURE__ */ component$(({
  value,
  onClick,
  ...props
}: TabProps, children) => {
  const {
    id,
    value: current,
    onSelect
  } = inject(Tabs$)
  const selected = is(current, value)

  return (
    Button({
      ...props,
      id: getTabId(id, value),
      role: 'tab',
      tabIndex: when(selected, 0, -1),
      onClick(event) {
        onClick?.(event)

        if (!event.defaultPrevented) {
          scrollToTab(event.currentTarget)

          if (!$get(selected)) {
            onSelect(value)
          }
        }
      },
      'aria-selected': selected,
      'aria-controls': getTabPanelId(id, value)
    })(
      ...children
    )
  )
})

export interface TabPanelProps extends Omit<Attributes<'div'>, 'id' | 'role' | 'hidden' | 'aria-label' | 'aria-labelledby'> {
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
 * `tabIndex: -1` it goes on to what there is.
 */
export const TabPanel = /* @__PURE__ */ component$(({
  class: className,
  value,
  ...props
}: TabPanelProps, children) => {
  const {
    id,
    value: current
  } = inject(Tabs$)

  return (
    div({
      class: [styles.panel, className],
      tabIndex: 0,
      ...props,
      id: getTabPanelId(id, value),
      hidden: isNot(current, value),
      role: 'tabpanel',
      'aria-labelledby': getTabId(id, value)
    })(
      ...children
    )
  )
})
