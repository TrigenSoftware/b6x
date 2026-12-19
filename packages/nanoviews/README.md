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
import { component$ } from 'nanoviews'
import { Button } from '@b6x/nanoviews/components/Button'
import styles from './SaveButton.module.css'

export const SaveButton = component$(({ $saving, onSave }) => (
  Button({
    class: styles.root,
    busy: $saving,
    onClick: onSave
  })(
    'Save'
  )
))
```

Every component has an entry of its own, `@b6x/nanoviews/components/<Name>`. The root, `@b6x/nanoviews`, holds what the components are built of, such as `onBusy`, for the controls you write yourself.

The bundler must support CSS Modules, see [Styles](https://github.com/TrigenSoftware/b6x#styles).
