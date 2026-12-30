# Combobox

A field that suggests from a list as a person types: a `ComboboxInput`, and a `ComboboxPopover` with a `ComboboxList` of `ComboboxOption`s. The arrows go through the options while focus stays in the field, and Enter takes the highlighted one.

## Usage

The text and the options are the application's: it finds those that match, and says with the press of one what a choice does. The list opens as a person types, at a press on the field and by the arrows, and closes with a choice:

```ts
import { computed, signal } from 'nanoviews/store'
import { component$, for_, if_ } from 'nanoviews'
import { Combobox, ComboboxInput, ComboboxList, ComboboxOption, ComboboxPopover } from '@b6x/nanoviews/components/Combobox'
import styles from './PlantName.module.css'

const PLANTS = ['Aloe', 'Basil', 'Bay laurel', 'Begonia', 'Fern', 'Mint', 'Thyme']

export const PlantName = component$(() => {
  const $text = signal('')
  const $plants = computed(() => (
    PLANTS.filter(plant => plant.toLowerCase().includes($text().trim().toLowerCase()))
  ))

  return (
    Combobox()(
      ComboboxInput({
        value: $text,
        'aria-label': 'Plant'
      }),
      if_(() => $plants().length > 0)(() => (
        ComboboxPopover({
          class: styles.popover
        })(
          ComboboxList({
            'aria-label': 'Plants'
          })(
            for_($plants, plant => plant)((_$plant, _$index, plant) => (
              ComboboxOption({
                onClick() {
                  $text(plant)
                }
              })(
                plant
              )
            ))
          )
        )
      ))
    )
  )
})
```

The popover is rendered while there is something to show, and that may be words too. Where the options come from a server, the list is `aria-busy` while they are those of the former text, and a [`Status`](../Status/README.md) says what is going on:

```ts
import type { Accessor, WritableSignal } from 'nanoviews/store'
import { component$, for_, if_ } from 'nanoviews'
import { Combobox, ComboboxInput, ComboboxList, ComboboxOption, ComboboxPopover } from '@b6x/nanoviews/components/Combobox'
import { Status } from '@b6x/nanoviews/components/Status'
import styles from './PlantFinder.module.css'

interface PlantFinderProps {
  $text: WritableSignal<string>
  /** What the server has found for the text, or while it is `$loading`, for the one before */
  $plants: Accessor<string[]>
  $loading: Accessor<boolean>
}

export const PlantFinder = component$(({ $text, $plants, $loading }: PlantFinderProps) => (
  Combobox()(
    ComboboxInput({
      value: $text,
      'aria-label': 'Plant'
    }),
    if_($text)(() => (
      ComboboxPopover({
        class: styles.popover
      })(
        if_(() => $plants().length > 0)(() => (
          ComboboxList({
            'aria-label': 'Plants',
            'aria-busy': $loading
          })(
            for_($plants, plant => plant)((_$plant, _$index, plant) => (
              ComboboxOption({
                onClick() {
                  $text(plant)
                }
              })(
                plant
              )
            ))
          )
        )),
        Status()(() => {
          if ($loading()) {
            return 'Searching…'
          }

          return $plants().length > 0 ? '' : 'Nothing found'
        })
      )
    ))
  )
))
```

In a [form](../Form/README.md) the field is a `FormControl` with `ComboboxInput` in `as`.

## Props

### Combobox

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `autoHighlight` | `Signalish<boolean>` | `false` | The first option is highlighted by itself, and Enter takes it: for a field whose value comes from the list alone. Without it any text will do, and Enter sends it until a person goes to an option. |

It renders nothing of its own.

### ComboboxInput

It has no props of its own. It takes those of a [`TextInput`](../TextInput/README.md), but for `role` and `list`, and the `aria-*` ones that join it to its list. The browser suggests nothing of its own in it, and does not check its spelling.

### ComboboxPopover

It has no props of its own. It takes those of a [`Popover`](../Popover/README.md), but for `open`, `anchor`, `tabIndex` and `onCancel`, which the combobox gives it.

### ComboboxList

It has no props of its own. It takes those of a `<div>`, but for `id`, `role` and `tabIndex`. Give it a name, by `aria-label`.

### ComboboxOption

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | `button` | What it renders: `a` for a link. |
| `id` | `string` | made by itself | The field points at the highlighted one by that. |

All other props are those of a [`Button`](../Button/README.md), `start`, `end` and `disabled` among them, but for `role`, `tabIndex` and `aria-selected`. Its `onClick` makes the choice, and one that prevents the default leaves the list open, as where a few are chosen.

## Keyboard

Focus stays in the field all the time.

| Key | What it does |
|-----|--------------|
| ↓ | Opens the list on its first option, and then goes to the next one, and round. One that is `disabled` or `hidden` is passed over. |
| ↑ | Opens the list on its last option, and then goes to the one before, and round. |
| Enter | Takes the highlighted option. With none it closes the list and sends the form. |
| Escape | Closes the list alone. A dialog around it stays open. |

With Ctrl, Cmd or Shift the arrows move the caret and select, as in any field. Enter that takes a word of an input method, such as that of Japanese, takes no option.

A mouse highlights the option that it moves over, and takes the highlight along as it leaves the list. Typing takes the highlight off too.

## Styles

It brings the options one under another, with their words at the start, and a popover that is at least as wide as the field and no higher than there is room for. The popover opens under the field, and over it where there is more than twice as much room. As the page scrolls it may change sides, but never for less room. What the on-screen keyboard covers is no room. The highlighted option is `aria-selected`, and the application draws it:

```css
.popover {
  inset-block: 4px;
  max-block-size: min(300px, var(--comboboxSizeRoom) - 8px);
}

.popover [role=option] {
  border: 0;
  background: none;
  padding: 8px 12px;
}

.popover [aria-selected=true] {
  background: #eee;
}
```

| Property | What it tells |
|----------|---------------|
| `--comboboxSizeRoom` | How high the room is on that side of the field, up to the end of what is seen. The popover alone has it, what stands in it does not. The gap comes off it at both ends. A `100%` in its place takes what the keyboard covers for room. |

| Selector | What it finds |
|----------|---------------|
| `[aria-selected=true]` | The highlighted option. |
| `[aria-busy=true]` | The list while its options are those of the former text. |
| `[aria-expanded=true]` | The field while there are options over the page. |
| `[data-side=top]` | The popover over the field. A `position-area` of the application's own is said for it too. |
| `[data-hiding]` | The popover on its way out. |

## Notes

- While the list is `aria-busy` no option is highlighted by itself, and with `autoHighlight` Enter waits for the new ones.
- Options that belong together stand in an element with `role='group'` and an `aria-label`.
- A button of the application's opens the list by `click()` of the field. The field takes focus, and on a phone the keyboard, which would cover the list, stays down until a person presses the field.
