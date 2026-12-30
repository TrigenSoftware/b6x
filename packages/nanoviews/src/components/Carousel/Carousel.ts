import {
  type Signalish,
  $get
} from 'nanoviews/store'
import {
  type Attributes,
  component$,
  div,
  effect$
} from 'nanoviews'
import {
  loopPages,
  watchCarousel
} from '@b6x/common/components/Carousel'
import styles from '@b6x/common/components/Carousel/Carousel.module.css'

export interface CarouselProps extends Attributes<'div'> {
  /**
   * The page it stands at, from 0. It goes to another one as this changes.
   */
  index: Signalish<number>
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

const CarouselRoot = /* @__PURE__ */ component$(({
  class: className,
  ref,
  index,
  loop,
  onTurn,
  ...props
}: CarouselRootProps, children) => {
  let root: HTMLElement
  let turn: (index: number) => void

  effect$(() => {
    const [turnTo, stop] = watchCarousel(root, onTurn, loop)

    turn = turnTo

    return stop
  })

  effect$(() => turn($get(index)))

  return (
    div({
      class: [styles.root, className],
      role: 'group',
      tabIndex: 0,
      ...props,
      ref: [
        (target) => {
          if (target) {
            root = target
          }
        },
        ref
      ],
      'data-loop': loop && ''
    })(
      ...children
    )
  )
})

/**
 * Pages in a row, one in view, that a person turns: with a finger, a wheel, the arrows, or Tab to what is
 * in the next one. One swipe is one page. Its children are the pages, and each is as wide as the carousel,
 * unless the application lets its neighbours be seen. In a dialog the arrows turn it wherever focus is,
 * but not from a field. Give it a name, `aria-label` or `aria-labelledby`, and since not everyone can
 * drag, buttons that turn it too. How it moves as `index` changes is its `scroll-behavior`.
 */
export const Carousel = /* @__PURE__ */ component$((props: CarouselProps, children) => (
  CarouselRoot(props)(
    ...children
  )
))

/**
 * A `Carousel` whose last page is followed by the first one, whatever turns it. No page is copied: each goes from
 * one side to the other while nobody sees it. `index` and `onTurn` count the pages as they come, and a new `index`
 * is gone to by the short way round.
 */
export const LoopCarousel = /* @__PURE__ */ component$((props: CarouselProps, children) => (
  CarouselRoot({
    ...props,
    loop: loopPages
  })(
    ...children
  )
))
