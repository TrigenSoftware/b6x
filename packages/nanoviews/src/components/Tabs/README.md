# Tabs

Parts of a page that take turns in one place: a `TabList` of `Tab`s, and a `TabPanel` for each. The arrows go from tab to tab and select the one they come to, and the Tab key goes on into its panel.

## Usage

Which tab is selected is in the hands of the application, so it may be kept in the address of the page. `Tabs` renders nothing of its own:

```ts
import { is, signal } from 'nanoviews/store'
import { component$, p, if_ } from 'nanoviews'
import { Tab, TabList, TabPanel, Tabs } from '@b6x/nanoviews/components/Tabs'
import { TextArea } from '@b6x/nanoviews/components/TextArea'
import styles from './PlantTabs.module.css'

export const PlantTabs = component$(() => {
  const $tab = signal('notes')

  return (
    Tabs({
      value: $tab
    })(
      TabList({
        class: styles.tabs,
        'aria-label': 'Basil'
      })(
        Tab({
          value: 'notes'
        })(
          'Notes'
        ),
        Tab({
          value: 'photos',
          end: '12'
        })(
          'Photos'
        ),
        Tab({
          value: 'history',
          disabled: true
        })(
          'History'
        )
      ),
      TabPanel({
        // The Tab key goes on to the field in it
        tabIndex: -1,
        value: 'notes'
      })(
        TextArea({
          'aria-label': 'Notes'
        })
      ),
      TabPanel({
        value: 'photos'
      })(
        if_(is($tab, 'photos'))(() => (
          p()('Twelve photos are loaded with this tab alone')
        ))
      ),
      TabPanel({
        value: 'history'
      })(
        'No history yet'
      )
    )
  )
})
```

The panels that are not selected stay in the page, hidden, with what was done in them, such as the text of the notes. What is to come only with its tab, such as the photos here, is rendered under a condition.

## Props

### Tabs

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `Signalish<string>` | required | The `value` of the tab that is selected, and of its panel. A signal takes that of the tab that a person selects by itself. |
| `onValueChange` | `(value: string) => void` | | A person selects another tab. A `value` that is only read, such as one in the address, needs it. |
| `id` | `string` | made by itself | What the ids of the tabs and the panels derive from. |

### TabList

It has no props of its own. It takes those of a `<div>`, but for `role` and `tabIndex`. Give it a name, by `aria-label` or `aria-labelledby`. With `aria-orientation='vertical'` the tabs are a column, and the arrows up and down go through them.

### Tab

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | required | What tells it from the others. |

All other props are those of a [`Button`](../Button/README.md), `start`, `end` and `disabled` among them, but for `as`, `id`, `role`, `tabIndex`, `aria-selected` and `aria-controls`.

### TabPanel

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | required | The `value` of its tab. |

All other props go to the `<div>`, but for `id`, `role`, `hidden` and its name, which is that of its tab.

## Keyboard

| Key | What it does |
|-----|--------------|
| Tab | Goes to the selected tab, and from there to its panel. |
| ← → | The tab before and the next one, and round. In a column those are ↑ and ↓. One that is disabled or hidden is passed over. |
| Home, End | The first tab and the last. |

The panel itself takes focus, as there may be nothing in it that does. With `tabIndex: -1` the Tab key goes on to what there is, as in the example.

## Styles

It brings only the hiding of the panels that are not selected. The application lays the tabs in a row and draws the selected one:

```css
.tabs {
  display: flex;
  gap: 24px;
  overflow: auto hidden;
  scroll-behavior: smooth;
  scrollbar-width: none;
}

.tabs > [role=tab] {
  flex: none;
  gap: 6px;
  border: 0;
  border-block-end: 2px solid transparent;
  background: none;
  padding: 8px 0;
  scroll-margin-inline: 48px;
}

.tabs > [aria-selected=true] {
  border-block-end-color: currentcolor;
}
```

| Selector | What it finds |
|----------|---------------|
| `[aria-selected=true]` | The selected tab. |
| `:disabled` | A tab that cannot be selected. |
| `[data-part=start]`, `[data-part=end]` | The place before and after the words of a tab, such as that of a count. |

A row that is too long scrolls, and a tab cut at the edge of it comes into sight whole as it is pressed. `scroll-margin-inline` of the tabs shows some of the next one too, and `scroll-behavior` of the row makes that smooth.

## Notes

- Links from page to page are no tabs, however they look, but a `<nav>`.
- A choice that shows the same in another way, such as a list or a grid, is a group of [`Radio`](../Radio/README.md)s.
