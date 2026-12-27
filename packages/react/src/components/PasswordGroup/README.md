# PasswordGroup

A password that a button shows and hides. The group holds a `PasswordInput`, and in `toggle` a `PasswordToggle`. A press of the toggle leaves focus in the input and is announced, and the password hides again as its form is submitted.

## Usage

```tsx
import { useState } from 'react'
import { PasswordGroup, PasswordInput, PasswordToggle } from '@b6x/react/components/PasswordGroup'
import styles from './CurrentPassword.module.css'

export function CurrentPassword() {
  const [password, setPassword] = useState('')

  return (
    <PasswordGroup
      className={styles.password}
      shownLabel='Your password is visible'
      hiddenLabel='Your password is hidden'
      toggle={(
        <PasswordToggle
          showText='Show'
          hideText='Hide'
          showLabel='Show password'
          hideLabel='Hide password'
        />
      )}
    >
      <PasswordInput
        name='password'
        autoComplete='current-password'
        value={password}
        onChange={event => setPassword(event.target.value)}
        aria-label='Password'
      />
    </PasswordGroup>
  )
}
```

The room for the toggle is a padding of the input, as in an [`InputGroup`](../InputGroup/README.md):

```css
.password > input {
  padding-inline-end: 64px;
}
```

### In a form

The group is one control to a [form](../Form/README.md): it takes what is about it as a whole, all that a `FormControl` gives, and the input takes the rest, such as the value.

```tsx
import { type SubmitEvent, useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { Form, FormButton, FormControl, FormField, FormHint, FormLabel, FormMessage } from '@b6x/react/components/Form'
import { PasswordGroup, PasswordInput, PasswordToggle } from '@b6x/react/components/PasswordGroup'

const MIN_LENGTH = 8

interface NewPasswordProps {
  saving: boolean
  onSave(password: string): void
}

export function NewPassword({ saving, onSave }: NewPasswordProps) {
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const short = password.length < MIN_LENGTH
  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    setChecked(true)

    if (!short) {
      onSave(password)
    }
  }

  return (
    <Form
      busy={saving}
      onSubmit={onSubmit}
    >
      <FormField invalid={checked && short}>
        <FormLabel>New password</FormLabel>
        <FormControl
          as={PasswordGroup}
          shownLabel='Your password is visible'
          hiddenLabel='Your password is hidden'
          toggle={(
            <PasswordToggle
              showText='Show'
              hideText='Hide'
              showLabel='Show password'
              hideLabel='Hide password'
            />
          )}
          onBlur={() => setChecked(true)}
        >
          <PasswordInput
            name='password'
            autoComplete='new-password'
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setChecked(false)
            }}
          />
        </FormControl>
        <FormHint>Eight characters or more</FormHint>
        <FormMessage>{checked && short && 'This one is too short'}</FormMessage>
      </FormField>
      <FormButton
        as={Button}
        type='submit'
      >
        Save
      </FormButton>
    </Form>
  )
}
```

The binding of a field, as a library of forms gives it, goes to the input whole. It hears of a blur as focus leaves the group, not as it goes to the toggle. Here it is that of [nano_kit](https://nano-kit.js.org/form/):

```tsx
import { field, minLength } from '@nano_kit/form'
import { useTextField } from '@nano_kit/react-form'
import { FormControl, FormField, FormLabel, FormMessage } from '@b6x/react/components/Form'
import { PasswordGroup, PasswordInput, PasswordToggle } from '@b6x/react/components/PasswordGroup'

const $password = field('', minLength(8))

/** The field of a new password, in a `Form` */
export function NewPasswordField() {
  const [passwordProps, errors] = useTextField($password)
  const invalid = errors.length > 0

  return (
    <FormField invalid={invalid}>
      <FormLabel>New password</FormLabel>
      <FormControl
        as={PasswordGroup}
        shownLabel='Your password is visible'
        hiddenLabel='Your password is hidden'
        toggle={(
          <PasswordToggle
            showText='Show'
            hideText='Hide'
            showLabel='Show password'
            hideLabel='Hide password'
          />
        )}
      >
        <PasswordInput
          {...passwordProps}
          name='password'
          autoComplete='new-password'
        />
      </FormControl>
      <FormMessage>{invalid && 'Eight characters or more'}</FormMessage>
    </FormField>
  )
}
```

## Props

### PasswordGroup

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `toggle` | `ReactNode` | required | The `PasswordToggle`, which lies over the end of the input. |
| `shownLabel` | `string` | required | Announced as the password is shown, such as "Your password is visible". |
| `hiddenLabel` | `string` | required | Announced as it is hidden, such as "Your password is hidden". |
| `start` | `ReactNode` | | What lies over the start of the input, such as an icon. |
| `id` | `string` | made by itself | The id of the input, not of the group. A `FormField` gives it one. |
| `busy` | `boolean` | `false` | An answer is on its way: the input is read-only, and the toggle refuses a press. |
| `disabled` | `boolean` | `false` | The input and the toggle are disabled. |
| `aria-describedby` | `string` | | Goes to the input. A `FormField` gives it. |
| `aria-invalid` | `boolean` | | Goes to the input. A `FormField` gives it. |
| `onBlur` | `(event: FocusEvent<HTMLSpanElement>) => void` | | Focus has left the group. It is not called as focus goes from the input to the toggle, and the event is that of the input. |

All other props go to the [`InputGroup`](../InputGroup/README.md) that it renders, `className` and `ref` too, but for `as` and `end`.

### PasswordInput

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `aria-invalid` | `boolean` | that of the group | Says otherwise than the group. |
| `onBlur` | `(event: FocusEvent<HTMLInputElement>) => void` | | Focus has left the group, from the toggle too. It is not called as focus goes from the input to the toggle. |

All other props are those of a [`TextInput`](../TextInput/README.md), such as `name`, `autoComplete`, `value` and `onChange`, but for those that the group gives it: `id`, `type`, `busy`, `disabled` and `aria-describedby`.

### PasswordToggle

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `showText` | `ReactNode` | required | What is on it while the password is hidden, such as "Show" or an icon. |
| `hideText` | `ReactNode` | required | What is on it while the password is shown, such as "Hide". |
| `showLabel` | `string` | required | Its name while the password is hidden, such as "Show password". |
| `hideLabel` | `string` | required | Its name while the password is shown, such as "Hide password". |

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
