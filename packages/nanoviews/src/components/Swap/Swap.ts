import {
  type Attributes,
  type ComponentInstance,
  type LazyChild,
  component$,
  div
} from 'nanoviews'
import styles from '@b6x/common/components/Swap/Swap.module.css'

export interface SwapProps extends Attributes<'div'> {}

/**
 * A `SwapPlaceholder`, and then the contents, one element, or nothing until they are there.
 */
export type SwapChildren = [
  placeholder: ComponentInstance,
  contents: Element | LazyChild | false | null | undefined
]

/**
 * Contents and what stands in for them in one place, as large as the larger of the two: as one gives way to
 * the other, what is under them stays where it is.
 */
export const Swap = /* @__PURE__ */ component$(({
  class: className,
  ...props
}: SwapProps, children: SwapChildren) => (
  div({
    class: [styles.root, className],
    ...props
  })(
    ...children
  )
))

export interface SwapPlaceholderProps extends Attributes<'div'> {}

/**
 * What stands in for the contents of a `Swap` until they come, such as their shape in grey. From then on it
 * keeps its room, unseen and out of reach.
 */
export const SwapPlaceholder = /* @__PURE__ */ component$(({
  class: className,
  ...props
}: SwapPlaceholderProps, children) => (
  div({
    class: [styles.placeholder, className],
    ...props
  })(
    ...children
  )
))
