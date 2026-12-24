# @b6x/react

[![ESM-only package][package]][package-url]
[![NPM version][npm]][npm-url]
[![Build status][build]][build-url]
[![Coverage status][coverage]][coverage-url]

[package]: https://img.shields.io/badge/package-ESM--only-ffe536.svg
[package-url]: https://nodejs.org/api/esm.html

[npm]: https://img.shields.io/npm/v/%40b6x%2Freact.svg
[npm-url]: https://www.npmjs.com/package/@b6x/react

[build]: https://img.shields.io/github/actions/workflow/status/TrigenSoftware/b6x/tests.yml?branch=main
[build-url]: https://github.com/TrigenSoftware/b6x/actions

[coverage]: https://img.shields.io/codecov/c/github/TrigenSoftware/b6x.svg
[coverage-url]: https://app.codecov.io/gh/TrigenSoftware/b6x

Styleless base UI components for React, a part of [b6x](https://github.com/TrigenSoftware/b6x#readme).

## Install

```bash
pnpm add @b6x/react
# or
npm i @b6x/react
# or
yarn add @b6x/react
```

## Usage

```tsx
import { Button } from '@b6x/react/components/Button'
import styles from './SaveButton.module.css'

export function SaveButton({ saving, onSave }) {
  return (
    <Button
      className={styles.root}
      busy={saving}
      onClick={onSave}
    >
      Save
    </Button>
  )
}
```

Every component has an entry of its own, `@b6x/react/components/<Name>`. The root, `@b6x/react`, holds what the components are built of, such as `onBusy`, for the controls you write yourself.

## Hooks

A control takes its native props, `value` or `checked` and `onChange`. For a state of its own, outside of any form library, there are hooks in `@b6x/react/hooks`. Each gives what `useState` does and the props of the control:

```tsx
import { TextInput } from '@b6x/react/components/TextInput'
import { Radio } from '@b6x/react/components/Radio'
import { useRadioState, useTextState } from '@b6x/react/hooks'

const [search, setSearch, searchProps] = useTextState('')
const [size, setSize, getSizeProps] = useRadioState<'S' | 'M'>('S')

<TextInput {...searchProps} aria-label='Search'/>
<Radio {...getSizeProps('S')} name='size' aria-label='Small'/>
<Radio {...getSizeProps('M')} name='size' aria-label='Medium'/>
```

| Hook | State |
|------|-------|
| `useTextState` | The text of a `TextInput`, a `TextArea`, a `Select` or a `DateInput`. |
| `useNumberState` | The number of a `TextInput`, `undefined` while there is none in it. Its props set `type='number'`. |
| `useCheckboxState` | Whether a `Checkbox` is ticked. |
| `useRadioState` | The chosen value of a group of `Radio`. In place of the props it gives a function that makes them for the radio of a value. |

A component of your own that wires its parts by an id, such as a field and its hint, takes it from `useId`. Unlike the one of React, it takes the `id` of the consumer and gives it back, and makes one only where there is none:

```tsx
import { useId } from '@b6x/react/hooks'

function AmountField({ id, hint }: AmountFieldProps) {
  const fieldId = useId(id)
  // …
}
```

`useLongPress` is not about a state: it hears a finger that is held on an element, see [A long press](https://github.com/TrigenSoftware/b6x#a-long-press).

## Styles

The bundler must support CSS Modules, see [Styles](https://github.com/TrigenSoftware/b6x#styles).
