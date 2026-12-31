import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  a,
  component$
} from 'nanoviews'
import { unlessPrevented } from '@b6x/common'
import { skipTo } from '@b6x/common/components/SkipLink'
import styles from '@b6x/common/components/SkipLink/SkipLink.module.css'

export interface SkipLinkProps extends Attributes<'a'> {
  /**
   * `#` and the id of the place it leads to, such as `main`. With `tabIndex: -1` that takes focus.
   */
  href: Signalish<`#${string}`>
}

/**
 * A link past what every page starts with, such as its header, to the contents of this one. Put it first in
 * the page: it is out of sight until Tab comes to it. The address stays as it is, so Back leads to the page
 * before.
 */
export const SkipLink = /* @__PURE__ */ component$(({
  class: className,
  href,
  onClick,
  ...props
}: SkipLinkProps, children) => (
  a({
    class: [styles.root, className],
    ...props,
    href,
    onClick: unlessPrevented(onClick, event => skipTo(event, $get(href)))
  })(
    ...children
  )
))
