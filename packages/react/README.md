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

interface SaveButtonProps {
  saving: boolean
  onSave(): void
}

export function SaveButton({ saving, onSave }: SaveButtonProps) {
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

It brings the behavior, and the look is your own:

```css
.root {
  border: 0;
  border-radius: 8px;
  background: #2e7d32;
  padding: 8px 16px;
  color: white;
}

.root[aria-disabled=true] {
  opacity: 0.6;
}
```

## Entries

There is no entry with everything in it, so an import names what it takes:

| Entry | What it holds |
|-------|---------------|
| `@b6x/react/components/<Name>` | A [component](https://github.com/TrigenSoftware/b6x#components). Each has a README with examples and its props. |
| `@b6x/react/hooks` | All the [hooks](https://github.com/TrigenSoftware/b6x/tree/main/packages/react/src/hooks#readme): the state of a control, an id for the parts of a component, the address of a chosen file, a long press, a guard of [second presses](#second-presses). |
| `@b6x/react` | What the components are built of, such as `onBusy` and `focusWithoutKeyboard`, for the controls you write yourself, [`startFocus`](https://github.com/TrigenSoftware/b6x/tree/main/packages/react/src/components/Dialog#focus) for a `Dialog` whose contents have changed, and `guardSecondPress` for an application outside of its components. |

## Second presses

The second press of a double one may fall on what the first has brought under the pointer, such as the page under a dialog that closed. The hook [`useSecondPressGuard`](https://github.com/TrigenSoftware/b6x/tree/main/packages/react/src/hooks#usesecondpressguard) in the root component of an application refuses it. Outside of components `guardSecondPress` does the same, and returns what stops it:

```ts
import { guardSecondPress } from '@b6x/react'

guardSecondPress()
```

## Styles

The bundler must support CSS Modules, see [Styles](https://github.com/TrigenSoftware/b6x#styles).
