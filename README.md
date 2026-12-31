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

Each has a README in both packages, with examples, its props, its keys and what there is to style it by.

| Component | Description | README |
|-----------|-------------|--------|
| `Button` | A button, or a link styled as one. | [React](packages/react/src/components/Button/README.md) · [Nanoviews](packages/nanoviews/src/components/Button/README.md) |
| `TextInput` | A line of text or a number. | [React](packages/react/src/components/TextInput/README.md) · [Nanoviews](packages/nanoviews/src/components/TextInput/README.md) |
| `TextArea` | Lines of text. | [React](packages/react/src/components/TextArea/README.md) · [Nanoviews](packages/nanoviews/src/components/TextArea/README.md) |
| `Select` | One option of a list that a press opens. | [React](packages/react/src/components/Select/README.md) · [Nanoviews](packages/nanoviews/src/components/Select/README.md) |
| `Combobox` | A field that suggests from a list as a person types. | [React](packages/react/src/components/Combobox/README.md) · [Nanoviews](packages/nanoviews/src/components/Combobox/README.md) |
| `DateInput` | A day, a time or both, in the native field. | [React](packages/react/src/components/DateInput/README.md) · [Nanoviews](packages/nanoviews/src/components/DateInput/README.md) |
| `DatePicker` | A day in the application's own words, such as "Today". | [React](packages/react/src/components/DatePicker/README.md) · [Nanoviews](packages/nanoviews/src/components/DatePicker/README.md) |
| `FileInput` | Files that a person chooses or drops, in the native field. | [React](packages/react/src/components/FileInput/README.md) · [Nanoviews](packages/nanoviews/src/components/FileInput/README.md) |
| `FilePicker` | Files in the application's own words and look, such as a zone that a photo is dropped on. | [React](packages/react/src/components/FilePicker/README.md) · [Nanoviews](packages/nanoviews/src/components/FilePicker/README.md) |
| `FileDropZone` | A place that takes files for a field, such as a frame with a photo and its buttons. | [React](packages/react/src/components/FileDropZone/README.md) · [Nanoviews](packages/nanoviews/src/components/FileDropZone/README.md) |
| `InputGroup` | A control with something laid over its edges, such as an icon or a button. | [React](packages/react/src/components/InputGroup/README.md) · [Nanoviews](packages/nanoviews/src/components/InputGroup/README.md) |
| `PasswordGroup` | A password that its toggle shows and hides. | [React](packages/react/src/components/PasswordGroup/README.md) · [Nanoviews](packages/nanoviews/src/components/PasswordGroup/README.md) |
| `Checkbox` | A checkbox, which may be mixed. | [React](packages/react/src/components/Checkbox/README.md) · [Nanoviews](packages/nanoviews/src/components/Checkbox/README.md) |
| `Radio` | A radio of the group its `name` makes. | [React](packages/react/src/components/Radio/README.md) · [Nanoviews](packages/nanoviews/src/components/Radio/README.md) |
| `RangeInput` | A number set by a thumb on a line, such as a volume. | [React](packages/react/src/components/RangeInput/README.md) · [Nanoviews](packages/nanoviews/src/components/RangeInput/README.md) |
| `VisuallyHidden` | Words that are heard and not seen. | [React](packages/react/src/components/VisuallyHidden/README.md) · [Nanoviews](packages/nanoviews/src/components/VisuallyHidden/README.md) |
| `Status` | A message announced as it comes, such as "Saving…". | [React](packages/react/src/components/Status/README.md) · [Nanoviews](packages/nanoviews/src/components/Status/README.md) |
| `SkipLink` | A link past the header to the contents of the page, the first stop of Tab. | [React](packages/react/src/components/SkipLink/README.md) · [Nanoviews](packages/nanoviews/src/components/SkipLink/README.md) |
| `Form` | A form, the parts that join a control to its label, its hint and its message, a refusal that is announced each time, and the result of its submit. | [React](packages/react/src/components/Form/README.md) · [Nanoviews](packages/nanoviews/src/components/Form/README.md) |
| `Dialog` | A modal dialog, or a sheet that a finger pulls away. | [React](packages/react/src/components/Dialog/README.md) · [Nanoviews](packages/nanoviews/src/components/Dialog/README.md) |
| `Popover` | What opens over the page at a control and leaves the page in reach. | [React](packages/react/src/components/Popover/README.md) · [Nanoviews](packages/nanoviews/src/components/Popover/README.md) |
| `Menu` | The actions of a button. | [React](packages/react/src/components/Menu/README.md) · [Nanoviews](packages/nanoviews/src/components/Menu/README.md) |
| `Tooltip` | A few words over the page at a control. | [React](packages/react/src/components/Tooltip/README.md) · [Nanoviews](packages/nanoviews/src/components/Tooltip/README.md) |
| `Toaster` | Messages that come over the page by themselves, such as "Saved". | [React](packages/react/src/components/Toaster/README.md) · [Nanoviews](packages/nanoviews/src/components/Toaster/README.md) |
| `Toolbar` | Controls in a row that are one stop of Tab, such as those of an editor. | [React](packages/react/src/components/Toolbar/README.md) · [Nanoviews](packages/nanoviews/src/components/Toolbar/README.md) |
| `Tabs` | Parts of a page that take turns in one place. | [React](packages/react/src/components/Tabs/README.md) · [Nanoviews](packages/nanoviews/src/components/Tabs/README.md) |
| `Swap` | Contents, and what keeps their room while they load. | [React](packages/react/src/components/Swap/README.md) · [Nanoviews](packages/nanoviews/src/components/Swap/README.md) |
| `InfiniteScroll` | The end of a list, which asks for the next page as it comes near. | [React](packages/react/src/components/InfiniteScroll/README.md) · [Nanoviews](packages/nanoviews/src/components/InfiniteScroll/README.md) |
| `PullToRefresh` | A pull of the page from its very top, which refreshes it. | [React](packages/react/src/components/PullToRefresh/README.md) · [Nanoviews](packages/nanoviews/src/components/PullToRefresh/README.md) |
| `Carousel` | Pages in a row, one in view, such as those of a photo viewer, or in a loop. | [React](packages/react/src/components/Carousel/README.md) · [Nanoviews](packages/nanoviews/src/components/Carousel/README.md) |
| `ZoomArea` | A picture that a person zooms and moves. | [React](packages/react/src/components/ZoomArea/README.md) · [Nanoviews](packages/nanoviews/src/components/ZoomArea/README.md) |
| `AudioPlayer` | A recording, such as a voice note, with the application's own controls. | [React](packages/react/src/components/AudioPlayer/README.md) · [Nanoviews](packages/nanoviews/src/components/AudioPlayer/README.md) |

A control has a `busy` state for the time an answer is on its way: it keeps focus and refuses what would change it.

For React there are also [hooks](packages/react/src/hooks/README.md) that hold the state of a control, or of a component such as a `Carousel`. In Nanoviews a signal in `value`, `checked` or `index` does it. A behavior for an element of the application's own, such as a long press, is a [hook](packages/react/src/hooks/README.md#uselongpress) in React and a [custom event](packages/nanoviews/src/custom-events/README.md), a prop of any element, in Nanoviews.

A recording of the microphone, such as for a voice note, is the hook `useAudioRecorder` in both packages, for [React](packages/react/src/hooks/README.md#useaudiorecorder) and for [Nanoviews](packages/nanoviews/src/hooks/README.md#useaudiorecorder): the button that starts it and ends it is one of the application's.

For the whole application both packages have two hooks. `useSecondPressGuard` keeps the second press of a double one from what the first has brought under the pointer, and `useFileDropGuard` keeps the browser from opening a file that is let go of beside its field: see their README for [React](packages/react/src/hooks/README.md) or [Nanoviews](packages/nanoviews/src/hooks/README.md).

## Styles

The packages ship their [CSS Modules](https://github.com/css-modules/css-modules) as they are written, and each component imports its own. The bundler of the application processes them together with the application's styles, so only the styles of the components in use get into the bundle. The selectors weigh less than a class, so any class of the application overrides them, but for those that keep something unseen, such as a closed dialog. The controls keep the native look of the browser until the application draws its own, `appearance: none` included.

An inner element has its name in the `data-part` attribute to style it by, such as the `start` of a `Button`:

```css
.button > [data-part=start] {
  margin-inline-start: -4px;
}
```

The bundler must support CSS Modules, as Vite does out of the box. Node.js cannot import CSS, so for server rendering with Vite, and for tests in Vitest without a browser, keep the packages out of the externals:

```js
export default defineConfig({
  ssr: {
    // With no `^`: Vitest looks for it in the path of a file
    noExternal: [/@b6x\//]
  }
})
```
