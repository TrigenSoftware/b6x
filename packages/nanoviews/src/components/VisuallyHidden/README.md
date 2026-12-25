# VisuallyHidden

Words that are heard and not seen: for a screen reader alone, where the page around tells the rest to the eye. With `as` they are a label, a heading or a [`Status`](../Status/README.md).

## Usage

```ts
import { a, component$, fragment, label } from 'nanoviews'
import { TextInput } from '@b6x/nanoviews/components/TextInput'
import { VisuallyHidden } from '@b6x/nanoviews/components/VisuallyHidden'

export const PlantList = component$(() => (
  fragment(
    VisuallyHidden({
      as: label,
      for: 'search'
    })(
      'Search plants'
    ),
    TextInput({
      id: 'search',
      type: 'search',
      placeholder: 'Basil'
    }),
    a({
      href: '/plants/basil'
    })(
      'Read more',
      VisuallyHidden()('about basil')
    ),
    a({
      href: '/plants?page=2'
    })(
      'Next',
      VisuallyHidden({
        inline: true
      })(
        ', 2 plants'
      )
    )
  )
))
```

The links are heard as "Read more about basil" and "Next, 2 plants".

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | `span` | What it renders, such as a label, a heading or a `Status`. |
| `inline` | `boolean` | `false` | The words go on from the visible ones before them, with no space between: a comma after "Next" is heard right after it. For text alone. |

All other props go to the element, `class` and `ref` too.

## Styles

It brings all that it needs: the words take no room and move nothing around them. There is nothing in it for the application to draw.

## Notes

- A message that is heard and not seen is one element of the two, with a `Status` in `as`: `VisuallyHidden({ as: Status })`.
- The words stand out of the flow. In a scroller give what they stand in `position: relative`, or the page or the dialog around grows to reach them.
- A control with an icon alone needs no hidden words: `aria-label` names it.
- Do not hide in it what takes focus: a person who sees the page would lose sight of it. A link that shows itself in focus is a [`SkipLink`](../SkipLink/README.md).
