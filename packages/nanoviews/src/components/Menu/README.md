# Menu

The actions of a button: a `MenuTrigger`, and a `MenuList` of `MenuItem`s that it opens at the button. The arrows go through the items, and a choice closes the menu, with focus back on the button.

## Usage

A `Menu` joins a button to its list. It opens and closes by itself, and renders nothing of its own. `MenuTrigger` renders the button given in `as`:

```ts
import { a, component$, hr } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Menu, MenuItem, MenuList, MenuTrigger } from '@b6x/nanoviews/components/Menu'
import styles from './PlantMenu.module.css'

interface PlantMenuProps {
  onWater(): void
  onDelete(): void
}

export const PlantMenu = component$(({ onWater, onDelete }: PlantMenuProps) => (
  Menu()(
    MenuTrigger({
      as: Button,
      'aria-label': 'What to do with basil'
    })(
      '…'
    ),
    MenuList({
      class: styles.menu
    })(
      MenuItem({
        onClick: onWater
      })(
        'Water'
      ),
      MenuItem({
        as: a,
        href: '/plants/basil'
      })(
        'Open'
      ),
      hr(),
      MenuItem({
        onClick: onDelete
      })(
        'Delete'
      )
    )
  )
))
```

A choice is an item with `role='menuitemradio'` and `aria-checked`. A menu of choices alone opens on the chosen one:

```ts
import { is, signal } from 'nanoviews/store'
import { component$ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Menu, MenuItem, MenuList, MenuTrigger } from '@b6x/nanoviews/components/Menu'
import styles from './AccessMenu.module.css'

const ACCESSES = ['Can view', 'Can edit']

export const AccessMenu = component$(() => {
  const $access = signal('Can view')

  return (
    Menu()(
      MenuTrigger({
        as: Button
      })(
        $access
      ),
      MenuList({
        class: styles.menu
      })(
        ...ACCESSES.map(option => (
          MenuItem({
            role: 'menuitemradio',
            onClick() {
              $access(option)
            },
            'aria-checked': is($access, option)
          })(
            option
          )
        ))
      )
    )
  )
})
```

Where a few may be chosen, an item is a `menuitemcheckbox`. The menu opens on the first of the chosen, and an `onClick` that prevents the default leaves it open.

An item whose work takes a while leaves it open in the same way. The owner of the menu, which gives it the signal in `$open`, closes it once that is over:

```ts
import { signal } from 'nanoviews/store'
import { a, component$, fragment, if_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Menu, MenuItem, MenuList, MenuTrigger } from '@b6x/nanoviews/components/Menu'
import { Status } from '@b6x/nanoviews/components/Status'
import { VisuallyHidden } from '@b6x/nanoviews/components/VisuallyHidden'
import styles from './AccountMenu.module.css'

interface AccountMenuProps {
  /** Resolves once the answer has come, a refusal too */
  onSignOut(): Promise<void>
}

export const AccountMenu = component$(({ onSignOut }: AccountMenuProps) => {
  const $open = signal(false)
  const $signingOut = signal(false)

  return (
    fragment(
      Menu({
        $open
      })(
        MenuTrigger({
          as: Button
        })(
          'Anna'
        ),
        MenuList({
          class: styles.menu
        })(
          MenuItem({
            as: a,
            href: '/settings',
            busy: $signingOut
          })(
            'Settings'
          ),
          MenuItem({
            busy: $signingOut,
            async onClick(event) {
              event.preventDefault()
              $signingOut(true)
              await onSignOut()
              $signingOut(false)
              $open(false)
            }
          })(
            () => ($signingOut() ? 'Signing out…' : 'Sign out')
          )
        )
      ),
      VisuallyHidden({
        as: Status
      })(
        if_($signingOut)(() => 'Signing out…')
      )
    )
  )
})
```

A person may leave before that. The menu closes then, and closing it again moves no focus.

## Props

### Menu

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `string` | made by itself | The id of its button. That of its list derives from it. |
| `$open` | `WritableSignal<boolean>` | made by itself | Whether it is open. The menu writes to it, and so may its owner. |

### MenuTrigger

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `PolymorphicTarget` | required | The button that it renders, such as `Button`. |

All other props are those of the component in `as` and go to it, but for `id`, `aria-haspopup`, `aria-expanded` and `aria-controls`, which the menu gives it.

### MenuList

It is a [`Popover`](../Popover/README.md) and takes its props, such as `onClose`, but for those that the menu gives it: `id`, `open`, `anchor`, `role`, `tabIndex`, `onOpen`, `onCancel` and its name, which is that of the button.

### MenuItem

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `role` | `'menuitem' \| 'menuitemradio' \| 'menuitemcheckbox'` | `'menuitem'` | An action, a choice of one, or a choice of a few. A choice has `aria-checked` too. |
| `as` | `PolymorphicTarget` | `button` | What it renders: `a` for a link. |

All other props are those of a [`Button`](../Button/README.md), `start`, `end`, `busy` and `disabled` among them, but for `tabIndex`. An `onClick` that prevents the default leaves the menu open.

## Keyboard

| Key | On the button |
|-----|---------------|
| Enter, Space, ↓ | Opens the menu on its first item, or in a menu of choices alone on the first that is chosen. |
| ↑ | Opens it on the last item. |

| Key | In the menu |
|-----|-------------|
| ↓ ↑ | The next item and the one before, and round from the last to the first. One that is disabled or hidden is passed over. |
| Home, End | The first item and the last. |
| Enter, Space | Chooses the item. Space presses a link too. |
| Escape | Closes the menu, with focus back on the button. |
| Tab | Closes the menu and goes on from the button. |

## Styles

It brings the items one under another, each as wide as the menu, with their words at the start. The place, the gap and the motion are those of a [`Popover`](../Popover/README.md#placement) and are drawn in the same way.

| Selector | What it finds |
|----------|---------------|
| `[aria-expanded=true]` | The button while the menu is open. |
| `[data-hiding]` | The list on its way out. |
| `[role^=menuitem]` | An item. |
| `[aria-checked=true]` | A choice that is made. |
| `[data-part=start]`, `[data-part=end]` | The place before and after the words of an item. |

```css
.menu {
  inset-block: 4px;
  box-shadow: 0 4px 16px #0003;
  border: 0;
  border-radius: 12px;
  padding: 4px;
  max-block-size: 320px;
  inline-size: max-content;
}

.menu > [role^=menuitem] {
  border: 0;
  border-radius: 8px;
  background: none;
  padding: 8px 12px;
  text-decoration: none;
  color: inherit;
  font: inherit;
}

.menu > [role^=menuitem]:focus {
  background: #eee;
}

@media (hover: hover) {
  .menu > [role^=menuitem]:hover {
    background: #eee;
  }
}

.menu > [aria-checked=true]::after {
  margin-inline-start: auto;
  padding-inline-start: 16px;
  content: '✓';
}
```

With a `max-block-size` a long menu scrolls.

## Notes

- A tap outside closes the menu and does nothing else, as in the menus of a phone: a link or a button under the finger is not pressed. With a mouse the same click presses it too.
- Items that belong together stand in an element with `role='group'` and an `aria-label`, and a line between items is an `<hr>`.
- The arrows go through the items one by one in a menu that the application lays out as a grid too. An `onKeyDown` of the list that prevents the default puts its own keys in place of these.
- While the items are on their way, the list is `aria-busy` with "Loading…" in it, and a [`Status`](../Status/README.md) says so. Focus waits on the list, and the arrow down goes to the items as they come.
- An item that takes the button away too, such as Delete in a row of a list, gives focus to what stays.
