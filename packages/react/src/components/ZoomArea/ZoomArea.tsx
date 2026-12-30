import {
  type ComponentPropsWithRef,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import {
  type ZoomOptions,
  watchZoom
} from '@b6x/common/components/ZoomArea'
import styles from '@b6x/common/components/ZoomArea/ZoomArea.module.css'

export interface ZoomAreaProps extends ComponentPropsWithRef<'div'>, ZoomOptions {
  /**
   * Set while the picture is zoomed in.
   */
  'data-zoomed'?: never
}

/**
 * A picture that a person looks at closer: the first child, or the image of a `<picture>`, whole in the area.
 * It is zoomed by a pinch, a double press, the keys + and -, or a wheel with Ctrl, which is how a trackpad
 * tells of a pinch. Zoomed in, it is moved by a finger, a mouse or the arrows, and is whole again at another
 * double press, or once the area is out of sight or of another size. Give the area a height that does not come
 * from its picture: one that grows with it cannot zoom it. Its motion is the transition of `scale` and
 * `translate` of the picture. In a dialog its keys are heard wherever focus is, but not from a field.
 * Elsewhere they are heard with focus in it, which it takes by a press alone. With a `tabIndex` of 0 it is a
 * stop of Tab too, and needs a role and a name then.
 */
export function ZoomArea({
  ref,
  className,
  minZoom,
  maxZoom,
  doublePressZoom,
  children,
  ...props
}: ZoomAreaProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const getOptions = useEffectEvent(() => ({
    minZoom,
    maxZoom,
    doublePressZoom
  }))

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => watchZoom(rootRef.current!, getOptions), [])

  return (
    <div
      className={clsx(styles.root, className)}
      // Zoomed in it scrolls, and of that Chrome and Firefox make a stop of Tab: one with no name, which goes as the
      // picture is whole again, and takes focus along
      tabIndex={-1}
      {...props}
      ref={rootRef}
    >
      {children}
    </div>
  )
}
