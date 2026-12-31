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

The state of a control is a signal in its `value` or `checked`: the control shows it, and writes there what a person types or chooses. A group of checkboxes or radios has one signal, and `toggleOf` of `nanoviews/store` binds each of them to it.

## Entries

There is no entry with everything in it, so an import names what it takes:

| Entry | What it holds |
|-------|---------------|
| `@b6x/nanoviews/components/<Name>` | A [component](https://github.com/TrigenSoftware/b6x#components). Each has a README with examples and its props. |
| `@b6x/nanoviews/hooks` | The [hooks](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/hooks#readme): a recording of the microphone, the guards of [a whole application](#a-whole-application). |
| `@b6x/nanoviews/custom-events/<name>` | A [custom event](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/custom-events#readme), a prop of any element, such as `onLongPress`. |
| `@b6x/nanoviews` | What the components are built of, such as `onBusy` and `focusWithoutKeyboard`, for the controls you write yourself, `startFocus` for a [`Popover`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/components/Popover#focus) as it opens and a [`Dialog`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/components/Dialog#focus) whose contents have changed, [`requestClose`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/components/Dialog#closing) for a press that closes one and is on no button, [`getFileKey`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/components/FileInput#several-files) for what tells one chosen file from another, and `guardSecondPress` and `guardFileDrop` for an application outside of its components. |

## A whole application

Two hooks are for the root component of an application, each called once:

- [`useSecondPressGuard`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/hooks#usesecondpressguard) refuses the second press of a double one that falls on what the first has brought under the pointer, such as the page under a dialog that closed.
- [`useFileDropGuard`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews/src/hooks#usefiledropguard) refuses a file that is let go of beside its field, which the browser would open.

Outside of components `guardSecondPress` and `guardFileDrop` do the same, and each returns what stops it:

```ts
import { guardFileDrop, guardSecondPress } from '@b6x/nanoviews'

guardSecondPress()
guardFileDrop()
```

## Styles

The bundler must support CSS Modules, see [Styles](https://github.com/TrigenSoftware/b6x#styles).
