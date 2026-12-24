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

The state of a control is a signal in its `value` or `checked`.

## Custom events

A behavior for an element of your own is a [custom event](https://nanoviews.js.org/guides/core-concepts/#custom-events), a prop that every element and every component takes beside `onClick`. An application imports it once, where it starts:

```ts
import '@b6x/nanoviews/custom-events/onLongPress'
```

`onLongPress` hears a finger that is held on the element, see [A long press](https://github.com/TrigenSoftware/b6x#a-long-press):

```ts
import { a, component$, li } from 'nanoviews'

export const PlantCard = component$(({ plant, onSelect }) => (
  li({
    onLongPress: onSelect
  })(
    a({
      href: plant.href
    })(
      plant.name
    )
  )
))
```

A library leaves that import out, as it would stay in every bundle. It defines the event in each component that uses it, and a bundle has it only with such a component:

```ts
import { component$, li } from 'nanoviews'
import { defineLongPress } from '@b6x/nanoviews/custom-events/pure/onLongPress'

export const Card = component$(({ onSelect }, children) => {
  defineLongPress()

  return (
    li({
      onLongPress: onSelect
    })(
      ...children
    )
  )
})
```

## Styles

The bundler must support CSS Modules, see [Styles](https://github.com/TrigenSoftware/b6x#styles).
