# PasswordGroup

A password that a button shows and hides. The group holds a `PasswordInput`, and in `toggle` a `PasswordToggle`. A press of the toggle leaves focus in the input and is announced, and the password hides again as its form is submitted.

## Usage

```ts
import { signal } from 'nanoviews/store'
import { component$ } from 'nanoviews'
import { PasswordGroup, PasswordInput, PasswordToggle } from '@b6x/nanoviews/components/PasswordGroup'
import styles from './CurrentPassword.module.css'

export const CurrentPassword = component$(() => {
  const $password = signal('')

  return (
    PasswordGroup({
      class: styles.password,
      shownLabel: 'Your password is visible',
      hiddenLabel: 'Your password is hidden',
      toggle: PasswordToggle({
        showText: 'Show',
        hideText: 'Hide',
        showLabel: 'Show password',
        hideLabel: 'Hide password'
      })
    })(
      PasswordInput({
        name: 'password',
        autoComplete: 'current-password',
        value: $password,
        'aria-label': 'Password'
      })
    )
  )
})
```

The room for the toggle is a padding of the input, as in an [`InputGroup`](../InputGroup/README.md):

```css
.password > input {
  padding-inline-end: 64px;
}
```

### In a form

The group is one control to a [form](../Form/README.md): it takes what is about it as a whole, all that a `FormControl` gives, and the input takes the rest, such as the value.

```ts
import { type Accessor, computed, signal } from 'nanoviews/store'
import { component$, if_ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import { Form, FormButton, FormControl, FormField, FormHint, FormLabel, FormMessage } from '@b6x/nanoviews/components/Form'
import { PasswordGroup, PasswordInput, PasswordToggle } from '@b6x/nanoviews/components/PasswordGroup'

const MIN_LENGTH = 8

interface NewPasswordProps {
  $saving: Accessor<boolean>
  onSave(password: string): void
}

export const NewPassword = component$(({ $saving, onSave }: NewPasswordProps) => {
  const $password = signal('')
  const $checked = signal(false)
  const $short = computed(() => $password().length < MIN_LENGTH)
  const $invalid = computed(() => $checked() && $short())

  return (
    Form({
      busy: $saving,
      onSubmit(event) {
        event.preventDefault()
        $checked(true)

        if (!$short()) {
          onSave($password())
        }
      }
    })(
      FormField({
        invalid: $invalid
      })(
        FormLabel()('New password'),
        FormControl({
          as: PasswordGroup,
          shownLabel: 'Your password is visible',
          hiddenLabel: 'Your password is hidden',
          toggle: PasswordToggle({
            showText: 'Show',
            hideText: 'Hide',
            showLabel: 'Show password',
            hideLabel: 'Hide password'
          }),
          onBlur() {
            $checked(true)
          }
        })(
          PasswordInput({
            name: 'password',
            autoComplete: 'new-password',
            value: $password,
            onInput() {
              $checked(false)
            }
          })
        ),
        FormHint()('Eight characters or more'),
        FormMessage()(
          if_($invalid)(() => 'This one is too short')
        )
      ),
      FormButton({
        as: Button,
        type: 'submit'
      })(
        'Save'
      )
    )
  )
})
```

## Props

### PasswordGroup

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `toggle` | `Child` | required | The `PasswordToggle`, which lies over the end of the input. |
| `shownLabel` | `Signalish<string>` | required | Announced as the password is shown, such as "Your password is visible". |
| `hiddenLabel` | `Signalish<string>` | required | Announced as it is hidden, such as "Your password is hidden". |
| `start` | `Child` | | What lies over the start of the input, such as an icon. |
| `id` | `string` | made by itself | The id of the input, not of the group. A `FormField` gives it one. |
| `busy` | `Signalish<boolean>` | `false` | An answer is on its way: the input is read-only, and the toggle refuses a press. |
| `disabled` | `Signalish<boolean>` | `false` | The input and the toggle are disabled. |
| `aria-describedby` | `Signalish<string>` | | Goes to the input. A `FormField` gives it. |
| `aria-invalid` | `Signalish<boolean>` | | Goes to the input. A `FormField` gives it. |
| `onBlur` | `(event: FocusEvent) => void` | | Focus has left the group. It is not called as focus goes from the input to the toggle. |

All other props go to the [`InputGroup`](../InputGroup/README.md) that it renders, `class` and `ref` too.

### PasswordInput

It has no props of its own. It takes those of a [`TextInput`](../TextInput/README.md), such as `name`, `autoComplete` and `value`, but for those that the group gives it: `id`, `type`, `busy`, `disabled`, `aria-describedby` and `aria-invalid`.

### PasswordToggle

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `showText` | `Child` | required | What is on it while the password is hidden, such as "Show" or an icon. |
| `hideText` | `Child` | required | What is on it while the password is shown, such as "Hide". |
| `showLabel` | `Signalish<string>` | required | Its name while the password is hidden, such as "Show password". |
| `hideLabel` | `Signalish<string>` | required | Its name while the password is shown, such as "Hide password". |

All other props are those of a [`Button`](../Button/README.md), but for `as`, `type`, `busy`, `disabled` and the names that the toggle gives itself. An `onClick` that prevents the default leaves the password as it is.

## Styles

| Selector | What it finds |
|----------|---------------|
| `[data-part=end]` | The place of the toggle, in the group. |
| `input` | The input, in the group. |
| `[aria-invalid=true]` | The input while the password is wrong, as its `FormField` says. |
| `[aria-disabled=true]` | The input and the toggle while the group is `busy`. |

Edge has a button of its own that shows a password. It is hidden, as the toggle stands in its place.

## Notes

- With the words on the toggle in its name, "Show" in "Show password", a person who controls the page by voice can say what they see.
- Where a page has two passwords, their toggles have names of their own: "Show current password", "Show new password".
- A shown password is plain text to the browser, so its spelling is not checked, which some browsers do on a server.
