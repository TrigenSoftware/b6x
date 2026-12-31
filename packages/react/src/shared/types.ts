import type {
  ComponentPropsWithRef,
  ElementType
} from 'react'

/**
 * Props of a component that renders the element or the component given in `as`: its own ones, `P`,
 * and those of the target. Its own take the place of the target's through `Omit`, which also makes
 * TypeScript check the rest: an intersection alone lets any attribute through once `as` is given.
 * With `as` among its own it has to be given.
 */
export type AsElementProps<T extends ElementType, P = object> = P & {
  as?: T
} & Omit<ComponentPropsWithRef<T>, keyof P | 'as'>
