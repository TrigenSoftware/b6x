# @b6x/nanoviews

[![ESM-only package][package]][package-url]
[![NPM version][npm]][npm-url]
[![Build status][build]][build-url]
[![Coverage status][coverage]][coverage-url]

[package]: https://img.shields.io/badge/package-ESM--only-ffe536.svg
[package-url]: https://nodejs.org/api/esm.html

[npm]: https://img.shields.io/npm/v/%40b6x%2Fnanoviews.svg
[npm-url]: https://www.npmjs.com/package/@b6x/nanoviews

[build]: https://img.shields.io/github/actions/workflow/status/TrigenSoftware/b6x/tests.yml?branch=main
[build-url]: https://github.com/TrigenSoftware/b6x/actions

[coverage]: https://img.shields.io/codecov/c/github/TrigenSoftware/b6x.svg
[coverage-url]: https://app.codecov.io/gh/TrigenSoftware/b6x

Styleless base UI components for [Nanoviews](https://github.com/TrigenSoftware/nanoviews), a part of [b6x](https://github.com/TrigenSoftware/b6x#readme).

## Install

```bash
pnpm add @b6x/nanoviews
# or
npm i @b6x/nanoviews
# or
yarn add @b6x/nanoviews
```

## Usage

```ts
import type { Accessor } from 'nanoviews/store'
import { component$ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import styles from './SaveButton.module.css'

interface SaveButtonProps {
  $saving: Accessor<boolean>
  onSave(): void
}

export const SaveButton = component$(({ $saving, onSave }: SaveButtonProps) => (
  Button({
    class: styles.root,
    busy: $saving,
    onClick: onSave
  })(
    'Save'
  )
))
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

A prop of the type `Signalish<T>` takes a value or a signal of it, and with a signal the component follows its changes, as `busy` here.

The state of a control is a signal in its `value` or `checked`: the control shows it, and writes there what a person types or chooses.

## Entries

There is no entry with everything in it, so an import names what it takes:

| Entry | What it holds |
|-------|---------------|
| `@b6x/nanoviews/components/<Name>` | A [component](https://github.com/TrigenSoftware/b6x#components). Each has a README with examples and its props. |
| `@b6x/nanoviews/custom-events/<name>` | A [custom event](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/custom-events#readme), a prop of any element, such as `onLongPress`. |
| `@b6x/nanoviews` | What the components are built of, such as `onBusy`, for the controls you write yourself. |

## Styles

The bundler must support CSS Modules, see [Styles](https://github.com/TrigenSoftware/b6x#styles).
