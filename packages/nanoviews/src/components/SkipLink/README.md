# SkipLink

A link past the header of every page to the contents of this one, for a person who goes by the keyboard or with a screen reader. It is the first stop of Tab, and out of sight until it takes focus.

## Usage

It stands first in the page, and leads to a place that takes focus:

```ts
import { a, component$, fragment, header, main, nav } from 'nanoviews'
import { SkipLink } from '@b6x/nanoviews/components/SkipLink'
import styles from './Page.module.css'

export const Page = component$((_props, children) => (
  fragment(
    SkipLink({
      class: styles.skip,
      href: '#main'
    })(
      'Skip to content'
    ),
    header()(
      nav({
        'aria-label': 'Garden'
      })(
        a({
          href: '/plants'
        })(
          'Plants'
        ),
        a({
          href: '/notes'
        })(
          'Notes'
        )
      )
    ),
    main({
      id: 'main',
      tabIndex: -1
    })(
      ...children
    )
  )
))
```

```css
.skip {
  inset: 8px auto auto 8px;
  border-radius: 8px;
  background: white;
  padding: 8px 16px;
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `href` | `` Signalish<`#${string}`> `` | required | `#` and the id of the place it leads to, such as that of `<main>`. |

All other props are those of an `<a>` and go to it, `class` and `ref` too.

## Styles

It brings its way out of sight and back: in focus it comes over what is there and moves nothing. Where it stands and how it looks is the application's, as above.

## Notes

- The place it leads to has `tabIndex: -1`, so that it takes focus. A press moves focus there and brings the place to the top of the window.
- A header pinned to the top of the window would cover the place. A `scroll-margin-block-start` of the place, as tall as the header, keeps it clear.
- The address stays as it is, so Back leads to the page before, and not to the top of this one. A place with no `tabIndex` is left to the browser, and has its address.
