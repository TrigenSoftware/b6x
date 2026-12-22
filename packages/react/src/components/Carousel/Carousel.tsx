import {
  type ComponentPropsWithRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import { watchCarousel } from '@b6x/common/components/Carousel'
import styles from '@b6x/common/components/Carousel/Carousel.module.css'

export interface CarouselProps extends ComponentPropsWithRef<'div'> {
  /**
   * The page it stands at, from 0. It goes to another one as this changes.
   */
  index: number
  /**
   * A person turns it to another page, by a finger, a wheel or a key. It goes back from one that `index`
   * does not become.
   */
  onTurn(index: number): void
}

/**
 * Pages in a row, one in view, that a person turns: with a finger, a wheel, the arrows, or Tab to what is
 * in the next one. One swipe is one page. Its children are the pages, and each is as wide as the carousel,
 * unless the application lets its neighbours be seen. In a dialog the arrows turn it wherever focus is,
 * but not from a field. Give it a name, `aria-label` or `aria-labelledby`, and since not everyone can
 * drag, buttons that turn it too. How it moves as `index` changes is its `scroll-behavior`.
 */
export function Carousel({
  ref,
  className,
  index,
  onTurn,
  children,
  ...props
}: CarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const turnRef = useRef<(index: number) => void>(null)
  const onTurnRef = useRef(onTurn)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  useLayoutEffect(() => {
    onTurnRef.current = onTurn
  })

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => {
    const [turn, stop] = watchCarousel(rootRef.current!, next => onTurnRef.current(next))

    turnRef.current = turn

    return stop
  }, [])

  useLayoutEffect(() => {
    turnRef.current!(index)
  }, [index])

  return (
    <div
      className={clsx(styles.root, className)}
      role='group'
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- what scrolls is reached by Tab, for its keys
      tabIndex={0}
      {...props}
      ref={rootRef}
    >
      {children}
    </div>
  )
}
