# Roadmap

The components that b6x has, and those that may come, the most needed first. One is checked once it is in both packages, with its stories and specs. What each does is in the [README](README.md#components), and what belongs in the base at all is in [AGENTS.md](AGENTS.md#what-is-base).

## Components

- [x] `Button`
- [x] `TextInput`
- [x] `TextArea`
- [x] `Select`
- [x] `Combobox`
- [x] `DateInput`
- [x] `DatePicker`
- [x] `FileInput`
- [x] `FilePicker`
- [x] `InputGroup`
- [x] `PasswordGroup`
- [x] `Checkbox`
- [x] `Radio`
- [x] `VisuallyHidden`
- [x] `Status`
- [x] `Form` and its parts
- [x] `Dialog` and `DialogHandle`
- [x] `Popover`
- [x] `Menu`
- [x] `Tooltip`
- [x] `Toaster` and `Toast`
- [x] `Tabs`
- [x] `InfiniteScroll`
- [x] `SkipLink`
- [x] `Swap`
- [x] `PullToRefresh`
- [x] `Carousel`
- [x] `ZoomArea`
- [ ] `RangeInput`: the native one, which refuses a finger too while it is `busy`
- [ ] `Toolbar`: one stop of Tab for all its controls, and the arrows go through them
- [ ] `AudioPlayer`: a root that holds the `<audio>`, and in it the button and the position, a `RangeInput`
- [ ] `Form` of Nanoviews, `inert` until its page hydrates as that of React is: once Nanoviews renders on a server

## Hooks

They are for React alone. In Nanoviews a signal holds a state, and a behavior is a custom event: `onLongPress` for `useLongPress`.

- [x] `useId`
- [x] `useTextState`
- [x] `useNumberState`
- [x] `useCheckboxState`
- [x] `useRadioState`
- [x] `useLongPress`
- [ ] `useFileUrl`: the address of a chosen file, to show it before it is sent. For Nanoviews it is a signal in `@nano_kit/platform-web`, beside `mediaQuery`
- [ ] The state of a group of checkboxes, as `useRadioState` is that of a group of radios. For Nanoviews it is a signal over the list of what is checked, in nano_kit too

## Functions

They are called once, as an application starts, and come from the root of both packages.

- [ ] A guard against the second press of a double one, which falls on what has come under the finger with the first. A label beside its checkbox has to hear both
- [ ] What catches focus as its element goes, and gives it to the section round that, or else to `main` or the dialog. To be heard with a screen reader first
