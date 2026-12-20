# b6x

[![ESM-only package][package]][package-url]
[![Build status][build]][build-url]
[![Coverage status][coverage]][coverage-url]

[package]: https://img.shields.io/badge/package-ESM--only-ffe536.svg
[package-url]: https://nodejs.org/api/esm.html

[build]: https://img.shields.io/github/actions/workflow/status/TrigenSoftware/b6x/tests.yml?branch=main
[build-url]: https://github.com/TrigenSoftware/b6x/actions

[coverage]: https://img.shields.io/codecov/c/github/TrigenSoftware/b6x.svg
[coverage-url]: https://app.codecov.io/gh/TrigenSoftware/b6x

b6x, short for "basics", is a set of styleless base UI components for React and Nanoviews. A component brings its markup, behavior, accessibility and only the styles it needs to work. The look is up to the application.

> [!NOTE]
> Work in progress: the components are coming one by one, and their API may change.

## Packages

| Package | Description | Version |
|---------|-------------|---------|
| [`@b6x/common`](packages/common#readme) | Framework-agnostic code and styles shared by the components. | [![NPM version][common-npm]][common-npm-url] |
| [`@b6x/react`](packages/react#readme) | Components for React. | [![NPM version][react-npm]][react-npm-url] |
| [`@b6x/nanoviews`](packages/nanoviews#readme) | Components for [Nanoviews](https://github.com/TrigenSoftware/nanoviews). | [![NPM version][nanoviews-npm]][nanoviews-npm-url] |

<!-- common -->

[common-npm]: https://img.shields.io/npm/v/%40b6x%2Fcommon.svg
[common-npm-url]: https://www.npmjs.com/package/@b6x/common

<!-- react -->

[react-npm]: https://img.shields.io/npm/v/%40b6x%2Freact.svg
[react-npm-url]: https://www.npmjs.com/package/@b6x/react

<!-- nanoviews -->

[nanoviews-npm]: https://img.shields.io/npm/v/%40b6x%2Fnanoviews.svg
[nanoviews-npm-url]: https://www.npmjs.com/package/@b6x/nanoviews

## Components

| Component | Description |
|-----------|-------------|
| `Button` | A button, or with `as` a link styled as one, with `start` and `end` slots and a `busy` state that keeps focus and refuses a press. |
| `TextInput` | A line of text or a number. While `busy` it is read-only and keeps focus. |
| `TextArea` | Lines of text. While `busy` it is read-only and keeps focus. |
| `Select` | One option of a list that a press opens: the native `<select>`. While `busy` it keeps focus and refuses a press and the keys that would change it or open its list. |
| `InputGroup` | A control with something laid over its edges, in `start` and `end`: a press on an icon lands in the control, and a button takes its own. |
| `Checkbox` | A checkbox, which may be mixed, with `Indeterminate` in `checked`: React imports it from the entry of the component, Nanoviews from `nanoviews`. While `busy` it keeps focus and refuses a press. |
| `Radio` | A radio of the group its `name` makes. While `busy` it keeps focus and refuses a press. |
| `VisuallyHidden` | Words for assistive technologies alone, or with `as` a label or a heading that is heard and not seen. With `inline` they go on from the visible words before them: "Next" and ", 2 plants". |
| `Status` | A message announced as it comes, without moving focus, such as "Saving…". It is in the page before its message, so that a message it comes with is heard too. |

The controls keep the native look of the browser until the application draws its own, `appearance: none` included. An arrow of its own for a `Select` goes over it in the `end` of an `InputGroup`, and a press on it opens the list.

`busy` alone is not heard everywhere: on macOS, iOS and Android a change in the state of the control in focus reaches no screen reader. So a form says what it waits for in a `Status`. One that is heard and not seen is a `VisuallyHidden` with the `Status` in `as`:

```tsx
<VisuallyHidden as={Status}>{saving && 'Saving…'}</VisuallyHidden>
```

For React there are also [hooks](https://github.com/TrigenSoftware/b6x/tree/main/packages/react#hooks) that hold the state of a control. In Nanoviews a signal in `value` or `checked` does it.

## Styles

The packages ship their [CSS Modules](https://github.com/css-modules/css-modules) as they are written, and each component imports its own. The bundler of the application processes them together with the application's styles, so only the styles of the components in use get into the bundle. The selectors have no specificity, so any class of the application overrides them.

An inner element has its name in the `data-part` attribute to style it by, such as the `start` of a `Button`:

```css
.button > [data-part=start] {
  margin-inline-start: -4px;
}
```

The base lays a part where it belongs, and the application gives it room, since it knows the sizes. So a field in an `InputGroup` has a padding for what lies over it:

```css
.search > [data-part=start] {
  margin-inline-start: 12px;
}

.search:has(> [data-part=start]) > input {
  padding-inline-start: 40px;
}
```

The bundler must support CSS Modules, as Vite does out of the box. Node.js cannot import CSS, so for server rendering with Vite keep the packages out of the externals:

```js
export default defineConfig({
  ssr: {
    noExternal: [/^@b6x\//]
  }
})
```
