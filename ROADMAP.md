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
- [x] `FileDropZone`
- [x] `InputGroup`
- [x] `PasswordGroup`
- [x] `Checkbox`
- [x] `Radio`
- [x] `RangeInput`
- [x] `VisuallyHidden`
- [x] `Status`
- [x] `Form` and its parts
- [x] `Dialog` and its parts
- [x] `Popover`
- [x] `Menu`
- [x] `Tooltip`
- [x] `Toaster` and `Toast`
- [x] `Toolbar`
- [x] `Tabs`
- [x] `InfiniteScroll`
- [x] `SkipLink`
- [x] `Swap`
- [x] `PullToRefresh`
- [x] `Carousel`, and `LoopCarousel`, whose last page is followed by the first one
- [x] `ZoomArea`
- [x] `AudioPlayer`
- [ ] `Form` of Nanoviews, `inert` until its page hydrates as that of React is: once Nanoviews renders on a server

## Hooks

They are for React, and only the last three are for Nanoviews too. There a signal holds a state, and a behavior of an element is a custom event: `onLongPress` for `useLongPress`.

- [x] `useId`
- [x] `useTextState`
- [x] `useNumberState`
- [x] `useCheckboxState`
- [x] `useRadioState`
- [x] `useLongPress`
- [x] `useCheckboxGroupState`
- [x] `useFileUrl`
- [x] `useHydrated`
- [x] `usePropState`
- [x] `useAudioRecorder`
- [x] `useSecondPressGuard`
- [x] `useFileDropGuard`

What `useCheckboxGroupState` and `useFileUrl` do for React, signals of [nano_kit](https://github.com/TrigenSoftware/nano_kit) do for Nanoviews:

- [x] `toggleOf`: whether a value is chosen, in a list or alone. `checked` of a `Checkbox` or a `Radio` writes to the signal by it
- [x] `fileUrl` of `@nano_kit/platform-web`: the address of a chosen file

## Functions

They come from the root of both packages. One for a whole application is called once, as it starts.

- [x] `guardSecondPress`, for a whole application
- [x] `guardFileDrop`, for a whole application
- [x] `startFocus`, for a `Popover` as it opens and a `Dialog` whose contents have changed
- [x] `requestClose`, for a press that closes a `Dialog` and is on no button
- [x] `getFileKey`, for what tells one chosen file from another
- [ ] What catches focus as its element goes, and gives it to the section round that, or else to `main` or the dialog, for a whole application. To be heard with a screen reader first
