import {
  type PolymorphicProps,
  polymorphic$,
  span
} from 'nanoviews'
import styles from '@b6x/common/components/VisuallyHidden/VisuallyHidden.module.css'

interface BaseVisuallyHiddenProps {
  /**
   * For words that go on from the visible ones before them, such as `, 2 plants` after `Next`. They
   * stay in the same line, where a box of its own is parted by a space: `Next , 2 plants`. Text
   * alone.
   */
  inline?: boolean
}

export type VisuallyHiddenProps = BaseVisuallyHiddenProps & PolymorphicProps<'span'>

/**
 * Words for assistive technologies alone. They take no room, and with `as` they are a label, a
 * heading or a `Status` that is heard and not seen.
 */
export const VisuallyHidden = /* @__PURE__ */ polymorphic$(({
  class: className,
  as = span,
  inline,
  ...props
}: VisuallyHiddenProps, children) => (
  as({
    class: [styles.root, inline && styles.inline, className],
    ...props
  })(
    ...children
  )
))
