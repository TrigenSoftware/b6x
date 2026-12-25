# Custom events

A behavior for an element of your own is a [custom event](https://nanoviews.js.org/guides/core-concepts/#custom-events), a prop that every element and every component takes beside `onClick`.

| Event | Handler | When it is called |
|-------|---------|-------------------|
| [`onLongPress`](#onlongpress) | `() => void` | A finger is held on the element, and is still there. |

## In an application

An application imports an event once, where it starts:

```ts
import '@b6x/nanoviews/custom-events/onLongPress'
```

The import defines the event for the whole application and gives the prop its type. Storybook and the tests do not start where the application does, and there the prop would do nothing, with no error. So import the event in `.storybook/preview.ts` and in the setup file of the tests too.

## In a library

A library leaves that import out, as it would stay in every bundle. It defines the event in each component that uses it, and a bundle has it only with such a component:

```ts
import { component$, li } from 'nanoviews'
import { defineLongPress } from '@b6x/nanoviews/custom-events/pure/onLongPress'

interface CardProps {
  onSelect(): void
}

export const Card = component$(({ onSelect }: CardProps, children) => {
  defineLongPress()

  return (
    li({
      onLongPress: onSelect
    })(
      ...children
    )
  )
})
```

It is defined before the elements that use it are built, so the call stands in the body of the component. To define it once more changes nothing.

## onLongPress

Where a finger is held, a phone opens a preview or a menu of its own, or selects a word. `onLongPress` gives that finger to the application, such as to select a card:

```ts
import { signal } from 'nanoviews/store'
import { a, component$, label, li } from 'nanoviews'
import { Checkbox } from '@b6x/nanoviews/components/Checkbox'

interface PlantCardProps {
  href: string
  name: string
}

export const PlantCard = component$(({ href, name }: PlantCardProps) => {
  const $selected = signal(false)

  return (
    li({
      onLongPress() {
        $selected(true)
      }
    })(
      a({
        href
      })(
        name
      ),
      label()(
        Checkbox({
          checked: $selected
        }),
        'Selected'
      )
    )
  )
})
```

- The handler takes nothing, and is called while the finger is still there.
- An element with the prop always takes the finger, and its handler asks whether there is something to do now.
- A tap is still a press on the link, and a finger that moves still scrolls the page. The one that was held presses nothing as it is let go of.
- How long it takes is up to the phone: half a second, or as its user has set on Android.
- A field in the card keeps the finger held on it, and so does a menu that is open over the card.
- A finger selects no words of the card, and a mouse still does.
- Neither a mouse nor a keyboard has a long press, and nobody is told that there is one: give another way to do the same, such as the checkbox here or an item of a menu.
