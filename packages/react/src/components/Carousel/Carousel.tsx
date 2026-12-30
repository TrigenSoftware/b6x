import {
  type ComponentPropsWithRef,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef
} from 'react'
import clsx from 'clsx'
import {
  loopPages,
  watchCarousel
} from '@b6x/common/components/Carousel'
import styles from '@b6x/common/components/Carousel/Carousel.module.css'

export interface CarouselProps extends ComponentPropsWithRef<'div'> {
  /**
   * The page it stands at, from 0. It goes to another one as this changes.
   */
  index: number
  /**
   * Set on a `LoopCarousel`, for its stylesheet.
   */
  'data-loop'?: never
  /**
   * A person turns it to another page, by a finger, a wheel or a key. It goes back from one that `index`
   * does not become.
   */
  onTurn(index: number): void
}

interface CarouselRootProps extends CarouselProps {
  /**
   * What puts the pages in a loop. It is of some weight, so only a `LoopCarousel` brings it.
   */
  loop?: typeof loopPages
}

function CarouselRoot({
  ref,
  className,
  index,
  loop,
  onTurn,
  children,
  ...props
}: CarouselRootProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const turnRef = useRef<(index: number) => void>(null)
  const onTurnCallback = useEffectEvent(onTurn)

  // The element has one ref, and it is taken: the consumer's gets the same element
  useImperativeHandle(ref, () => rootRef.current!, [])

  // Before the browser draws: with nothing to draw after that, Chrome may be seconds late to hear a finger
  useLayoutEffect(() => {
    const [turn, stop] = watchCarousel(rootRef.current!, onTurnCallback, loop)

    turnRef.current = turn

    return stop
  }, [loop])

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
      data-loop={loop && ''}
    >
      {children}
    </div>
  )
}

/**
 * Pages in a row, one in view, that a person turns: with a finger, a wheel, the arrows, or Tab to what is
 * in the next one. One swipe is one page. Its children are the pages, and each is as wide as the carousel,
 * unless the application lets its neighbours be seen. In a dialog the arrows turn it wherever focus is,
 * but not from a field. Give it a name, `aria-label` or `aria-labelledby`, and since not everyone can
 * drag, buttons that turn it too. How it moves as `index` changes is its `scroll-behavior`.
 */
export function Carousel({
  children,
  ...props
}: CarouselProps) {
  return (
    <CarouselRoot {...props}>
      {children}
    </CarouselRoot>
  )
}

/**
 * A `Carousel` whose last page is followed by the first one, whatever turns it. No page is copied: each goes from
 * one side to the other while nobody sees it. `index` and `onTurn` count the pages as they come, and a new `index`
 * is gone to by the short way round.
 */
export function LoopCarousel({
  children,
  ...props
}: CarouselProps) {
  return (
    <CarouselRoot
      {...props}
      loop={loopPages}
    >
      {children}
    </CarouselRoot>
  )
}
